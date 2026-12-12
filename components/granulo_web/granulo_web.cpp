#include "granulo_web.h"
#include "esphome/components/web_server_idf/web_server_idf.h"
#include "esphome/components/wifi/wifi_component.h"
#include "esphome/core/application.h"
#include <ArduinoJson.h>
#include <esp_random.h>
#ifdef GRANULO_HTTPS
#include <esp_https_server.h>
#endif
#include <esp_timer.h>
#include <lwip/sockets.h>

namespace esphome::granulo_web {
namespace {
constexpr const char *AP_IP = "192.168.4.1";
constexpr const char *SETTINGS[] = {"r", "c", "t", "e", "f"};
constexpr const char *SENSORS[] = {"p", "kg", "d", "q", "signal", "drops"};
int64_t now_ms() { return esp_timer_get_time() / 1000; }

struct Request : public web_server_idf::AsyncWebServerRequest {
  explicit Request(httpd_req_t *req) : AsyncWebServerRequest(req) {}
};

std::string local_ip(httpd_req_t *req) {
  sockaddr_storage addr{};
  socklen_t len = sizeof(addr);
  char ip[INET_ADDRSTRLEN]{};
  if (getsockname(httpd_req_to_sockfd(req), reinterpret_cast<sockaddr *>(&addr), &len)) return {};
  if (addr.ss_family == AF_INET) {
    auto *v4 = reinterpret_cast<sockaddr_in *>(&addr);
    if (!inet_ntop(AF_INET, &v4->sin_addr, ip, sizeof(ip))) return {};
#if LWIP_IPV6
  } else if (addr.ss_family == AF_INET6) {
    auto *v6 = reinterpret_cast<sockaddr_in6 *>(&addr);
    if (!IN6_IS_ADDR_V4MAPPED(&v6->sin6_addr) ||
        !inet_ntop(AF_INET, &v6->sin6_addr.s6_addr[12], ip, sizeof(ip))) return {};
#endif
  } else return {};
  return ip;
}

esp_err_t reply(httpd_req_t *req, const char *status, const char *body = "") {
  httpd_resp_set_status(req, status);
  httpd_resp_set_type(req, "text/plain; charset=utf-8");
  return httpd_resp_sendstr(req, body);
}
}  // namespace

void Granulo::setup() {
  auto *wifi = wifi::global_wifi_component;
  if (!wifi->has_sta()) rescue_.open(wifi->is_connected(), now_ms());
  httpd_handle_t server = nullptr;
#ifdef GRANULO_HTTPS
  httpd_ssl_config_t ssl = HTTPD_SSL_CONFIG_DEFAULT();
  ssl.servercert = certificate_.data;
  ssl.servercert_len = certificate_.length;
  ssl.prvtkey_pem = private_key_.data;
  ssl.prvtkey_len = private_key_.length;
  auto &config = ssl.httpd;
  config.max_open_sockets = 2;
#else
  httpd_config_t config = HTTPD_DEFAULT_CONFIG();
  config.stack_size = 8192;
  config.max_open_sockets = 3;
#endif
  config.lru_purge_enable = true;
  config.max_uri_handlers = 5 + std::size(assets_);
  config.recv_wait_timeout = 4;
  config.send_wait_timeout = 4;
#ifdef GRANULO_HTTPS
  const auto started = httpd_ssl_start(&server, &ssl);
#else
  const auto started = httpd_start(&server, &config);
#endif
  if (started != ESP_OK) {
    wifi->disable();
    mark_failed();
    return;
  }
  auto add = [this, server](const char *uri, httpd_method_t method) {
    httpd_uri_t route{};
    route.uri = uri;
    route.method = method;
    route.user_ctx = this;
    route.handler = [](httpd_req_t *req) { return static_cast<Granulo *>(req->user_ctx)->handle_(req); };
    return httpd_register_uri_handler(server, &route) == ESP_OK;
  };
  bool registered = add("/", HTTP_GET) && add("/state", HTTP_GET) && add("/settings", HTTP_POST) &&
                    add("/wifi", HTTP_GET) && add("/wifi", HTTP_POST);
  for (const auto &asset : assets_) registered = registered && add(asset.path, HTTP_GET);
  if (!registered) {
#ifdef GRANULO_HTTPS
    httpd_ssl_stop(server);
#else
    httpd_stop(server);
#endif
    wifi->disable();
    mark_failed();
  }
}

bool Granulo::rescue_open() const { return rescue_.active(now_ms()); }

void Granulo::open_rescue() {
  auto *wifi = wifi::global_wifi_component;
  if (is_failed() || rebooting_ || !rescue_.open(wifi->is_connected(), now_ms())) return;
  wifi->set_ap_timeout(1000);
  if (wifi->is_disabled()) wifi->enable();
}

void Granulo::loop() {
  if (rebooting_) return;
  auto *wifi = wifi::global_wifi_component;
  const auto now = now_ms();
  const bool online = wifi->is_connected();
  if (rescue_.close_if_needed(online, now)) {
    wifi->set_ap_timeout(0);
    if (!online) {
      wifi->disable();
      if (wifi->has_sta()) wifi->enable();
    }
  }
  const bool portal = !online && rescue_open() && wifi->is_ap_active();
  Change change;
  {
    std::lock_guard lock(mutex_);
    portal_deadline_ = portal ? rescue_.until : 0;
    connected_ = online;
    if (queued_.index != -1) {
      if (queued_.index == 5) portal_deadline_ = 0;
      change = std::move(queued_);
      queued_ = {};
    }
  }
  if (change.index == 5 && portal) {
    rebooting_ = true;
    wifi->save_wifi_sta(change.ssid, change.key);
    set_timeout(800, []() { App.safe_reboot(); });
    return;
  }
  if (online && valid_setting(change.index, change.value, numbers_[3]->state, numbers_[4]->state,
                              sensors_[2]->state, health_->state)) {
    auto call = numbers_[change.index]->make_call();
    call.set_value(change.value);
    call.perform();
    refresh_ = 0;
  }
  if (online && now >= refresh_) {
    snapshot_();
    refresh_ = now + 1000;
  }
}

void Granulo::snapshot_() {
  JsonDocument data;
  for (int i = 0; i < 5; i++) data[SETTINGS[i]] = numbers_[i]->state;
  for (int i = 0; i < 4; i++) data[SENSORS[i]] = sensors_[i]->state;
  data["ok"] = health_->state;
  data["day"] = texts_[0]->state;
  data["week"] = texts_[1]->state;
  data["admin"] = false;
  std::string reader, admin;
  if (!data.overflowed()) serializeJson(data, reader);
  data["admin"] = true;
  data["ssid"] = texts_[2]->state;
  data["ip"] = texts_[3]->state;
  data["signal"] = sensors_[4]->state;
  data["drops"] = sensors_[5]->state;
  if (!data.overflowed()) serializeJson(data, admin);
  std::lock_guard lock(mutex_);
  public_state_.swap(reader);
  private_state_.swap(admin);
}

esp_err_t Granulo::challenge_(httpd_req_t *req, bool portal, bool stale) {
  auto &slot = challenges_[next_++ % 8];
  uint8_t bytes[16];
  esp_fill_random(bytes, sizeof(bytes));
  for (size_t i = 0; i < sizeof(bytes); ++i) snprintf(slot.nonce + i * 2, 3, "%02x", bytes[i]);
  slot.until = now_ms() + 600000;
  slot.last = 0;
  slot.portal = portal;
  char header[156];
  snprintf(header, sizeof(header), "Digest realm=\"GranulO\", qop=\"auth\", nonce=\"%s\"%s",
           slot.nonce, stale ? ", stale=true" : "");
  httpd_resp_set_hdr(req, "WWW-Authenticate", header);
  return reply(req, "401 Unauthorized");
}

esp_err_t Granulo::handle_(httpd_req_t *req) {
  Request request(req);
  httpd_resp_set_hdr(req, "Cache-Control", "no-store");
  httpd_resp_set_hdr(req, "X-Content-Type-Options", "nosniff");
  httpd_resp_set_hdr(req, "X-Frame-Options", "DENY");
  httpd_resp_set_hdr(req, "Referrer-Policy", "no-referrer");
  const auto ip = local_ip(req);
  const auto host = request.get_header("Host").value_or("");
  const auto origin = request.get_header("Origin").value_or("");
  const bool post = req->method == HTTP_POST;
  const auto now = now_ms();
  bool online, portal;
  {
    std::lock_guard lock(mutex_);
    online = connected_;
    portal = !online && now < portal_deadline_ && ip == AP_IP;
  }
  const bool allowed_host = !ip.empty() && (host == ip || (online && host == host_));
#ifdef GRANULO_HTTPS
  const bool same_origin = origin == "https://" + host;
#else
  const bool same_origin = origin == "http://" + host;
#endif
  if ((!portal && !online) || !allowed_host || (!origin.empty() && !same_origin))
    return reply(req, "403 Forbidden");
  // Le système du téléphone peut télécharger les icônes sans les identifiants Digest.
  if (online && req->method == HTTP_GET) {
    for (const auto &asset : assets_) {
      if (View(req->uri) != asset.path) continue;
      httpd_resp_set_type(req, asset.type);
      return httpd_resp_send(req, asset.data, asset.length);
    }
  }
  if (attempts_.blocked(now)) return reply(req, "429 Too Many Requests");
  const auto header = request.get_header("Authorization");
  if (!header) return challenge_(req, portal, false);
  Role role = Role::NONE;
  if (request.authenticate(admin_.user, admin_.password)) role = Role::ADMIN;
  else if (!portal && request.authenticate(viewer_.user, viewer_.password)) role = Role::VIEWER;
  if (role == Role::NONE) {
    attempts_.failed(now);
    return challenge_(req, portal, false);
  }
  Proof proof;
  if (!proof.parse(*header, req->uri)) return reply(req, "403 Forbidden");
  bool accepted = false;
  for (auto &slot : challenges_) {
    if (slot.accept(proof, portal, now)) {
      accepted = true;
      break;
    }
  }
  if (!accepted) return challenge_(req, portal, true);
  const auto route = authorize(role, portal, post, req->uri, same_origin);
  if (route == Route::DENIED) return reply(req, "403 Forbidden");
  if (route == Route::DASHBOARD || route == Route::PORTAL) {
    const auto &page = pages_[portal ? 1 : 0];
    httpd_resp_set_type(req, "text/html; charset=utf-8");
    httpd_resp_set_hdr(req, "Content-Security-Policy", page.policy);
    httpd_resp_set_hdr(req, "Content-Encoding", "gzip");
    return httpd_resp_send(req, page.data, page.length);
  }
  if (route == Route::STATE) {
    std::string response;
    {
      std::lock_guard lock(mutex_);
      response = role == Role::ADMIN ? private_state_ : public_state_;
    }
    if (response.empty()) return reply(req, "503 Service Unavailable");
    httpd_resp_set_type(req, "application/json");
    return httpd_resp_send(req, response.data(), response.size());
  }
  if (request.get_header("X-Granulo").value_or("") != "1" ||
      request.get_header("Content-Type").value_or("") != "application/json" ||
      req->content_len == 0 || req->content_len > 384) return reply(req, "400 Bad Request");
  char body[385]{};
  size_t used = 0;
  while (used < req->content_len) {
    int read = httpd_req_recv(req, body + used, req->content_len - used);
    if (read <= 0) return ESP_FAIL;
    used += read;
  }
  JsonDocument data;
  if (deserializeJson(data, body, used, DeserializationOption::NestingLimit(2)) || !data.is<JsonObject>())
    return reply(req, "400 Bad Request");
  Change next;
  if (route == Route::WIFI) {
    auto ssid = data["ssid"].as<JsonString>();
    auto key = data["key"].as<JsonString>();
    if (data.size() != 2 || !ssid || !key || ssid.size() < 1 || ssid.size() > 32 ||
        strlen(ssid.c_str()) != ssid.size() || !valid_wifi_key(View(key.c_str(), key.size())))
      return reply(req, "400 Bad Request");
    next.index = 5;
    next.ssid = ssid.c_str();
    next.key = key.c_str();
  } else if (route == Route::SETTINGS) {
    for (int i = 0; i < 5; i++) {
      if (data.size() == 1 && data[SETTINGS[i]].is<float>()) {
        next.index = i;
        next.value = data[SETTINGS[i]].as<float>();
      }
    }
    if (next.index < 0 || !std::isfinite(next.value)) return reply(req, "400 Bad Request");
  } else return reply(req, "403 Forbidden");
  bool queued = false;
  {
    std::lock_guard lock(mutex_);
    if (queued_.index == -1 && (portal ? now_ms() < portal_deadline_ : connected_)) {
      queued_ = std::move(next);
      queued = true;
    }
  }
  return reply(req, queued ? "202 Accepted" : "409 Conflict");
}
}  // namespace esphome::granulo_web

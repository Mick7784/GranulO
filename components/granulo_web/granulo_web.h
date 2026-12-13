#pragma once
#include "policy.h"
#include "esphome/core/component.h"
#include "esphome/components/binary_sensor/binary_sensor.h"
#include "esphome/components/sensor/sensor.h"
#include "esphome/components/number/number.h"
#include "esphome/components/text_sensor/text_sensor.h"
#include <esp_http_server.h>
#include <mutex>
#include <string>

#if defined(USE_WEBSERVER) || defined(USE_CAPTIVE_PORTAL) || defined(USE_WEBSERVER_OTA)
#error "GranulO ne doit pas activer un second serveur web ou une mise a jour web"
#endif

#if defined(USE_OTA) && !defined(USE_OTA_ENCRYPTION_REQUIRED)
#error "Les mises a jour par le reseau exigent le chiffrement"
#endif

namespace esphome::granulo_web {
#ifdef GRANULO_PUBLIC
#if defined(GRANULO_HTTPS) || defined(USE_API_PLAINTEXT) || defined(USE_OTA_ENCRYPTION_PROVISIONED)
#error "Configuration de distribution non securisee"
#endif
void init_device();
const uint8_t *device_psk();
#endif
class Granulo final : public Component {
 public:
#ifdef GRANULO_PUBLIC
  void device_credentials(const char *host);
#endif
#ifdef GRANULO_HTTPS
  void identity(const uint8_t *cert, size_t cert_size, const uint8_t *key, size_t key_size) {
    certificate_ = {cert, cert_size};
    private_key_ = {key, key_size};
  }
#endif
  void credentials(const char *host, const char *au, const char *ap, const char *vu, const char *vp,
                   const char *rescue_password) {
    host_ = host;
    admin_ = {au, ap};
    viewer_ = {vu, vp};
    rescue_password_ = rescue_password;
  }
  bool valid_wifi_key(View key) const {
    return distinct_wifi_key(key, admin_.password, viewer_.password, rescue_password_);
  }
  void page(int i, const uint8_t *data, size_t size, const char *policy) {
    pages_[i] = {reinterpret_cast<const char *>(data), size, policy};
  }
  void asset(int i, const char *path, const char *type, const uint8_t *data, size_t size) {
    assets_[i] = {path, type, reinterpret_cast<const char *>(data), size};
  }
  void bind_entity(int i, number::Number *entity) { numbers_[i] = entity; }
  void bind_entity(int i, sensor::Sensor *entity) { sensors_[i] = entity; }
  void bind_entity(int i, text_sensor::TextSensor *entity) { texts_[i] = entity; }
  void health(binary_sensor::BinarySensor *entity) { health_ = entity; }
  float get_setup_priority() const override { return setup_priority::BEFORE_CONNECTION; }
  void setup() override;
  void loop() override;
  void open_rescue();
  bool rescue_open() const;

 private:
#ifdef GRANULO_HTTPS
  struct Pem { const uint8_t *data; size_t length; } certificate_{}, private_key_{};
#endif
  const char *host_{};
  const char *rescue_password_{};
  struct Account { const char *user; const char *password; } admin_{}, viewer_{};
  struct Page { const char *data; size_t length; const char *policy; } pages_[2]{};
  struct Asset { const char *path; const char *type; const char *data; size_t length; } assets_[4]{};
  number::Number *numbers_[5]{};
  sensor::Sensor *sensors_[6]{};
  text_sensor::TextSensor *texts_[4]{};
  binary_sensor::BinarySensor *health_{};

  // Une seule tâche HTTP. Les entités ESPHome sont lues et modifiées dans loop().
  Challenge challenges_[8]{};
  size_t next_{0};
  Attempts attempts_;
  esp_err_t handle_(httpd_req_t *req);
  esp_err_t challenge_(httpd_req_t *req, Area area, bool stale);
  void snapshot_();
  Rescue rescue_;
  int64_t refresh_{0};
  bool rebooting_{false};
  std::mutex mutex_;
  struct Change {
    int index{-1};
    float value{0};
    std::string ssid, key;
  } queued_;
  std::string public_state_, private_state_;
  int64_t portal_deadline_{0};
  bool connected_{false};
};
}  // namespace esphome::granulo_web

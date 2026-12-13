#pragma once
#include <cmath>
#include <cstdint>
#include <string_view>

namespace esphome::granulo_web {
using View = std::string_view;

inline bool distinct_wifi_key(View key, View admin, View viewer, View rescue) {
  return key.size() >= 8 && key.size() <= 63 && key.find('\0') == View::npos &&
         key != admin && key != viewer && key != rescue;
}

enum class Role { NONE, VIEWER, ADMIN };
enum class Area { HOME, ADMIN, PORTAL };
inline Area area_for(bool portal, View path) {
  if (portal) return Area::PORTAL;
  return path.starts_with("/admin/") ? Area::ADMIN : Area::HOME;
}
inline const char *realm_for(Area area) {
  return area == Area::ADMIN ? "GranulO Admin" : "GranulO";
}
enum class Route { DENIED, DASHBOARD, STATE, SETTINGS, PORTAL, WIFI };

inline Route authorize(Role role, bool portal, bool post, View path, bool same_origin) {
  if (role == Role::NONE) return Route::DENIED;
  if (post && (!same_origin || role != Role::ADMIN)) return Route::DENIED;
  if (portal) {
    if (role != Role::ADMIN) return Route::DENIED;
    if (!post && (path == "/" || path == "/wifi")) return Route::PORTAL;
    return post && path == "/wifi" ? Route::WIFI : Route::DENIED;
  }
  if (area_for(false, path) == Area::ADMIN) {
    if (role != Role::ADMIN) return Route::DENIED;
    path.remove_prefix(View("/admin").size());
  }
  if (!post && path == "/") return Route::DASHBOARD;
  if (!post && path == "/state") return Route::STATE;
  if (post && path == "/settings") return Route::SETTINGS;
  return Route::DENIED;
}

struct Attempts {
  unsigned failures{0};
  int64_t reset_at{0};
  int64_t blocked_until{0};

  bool blocked(int64_t now) const { return now < blocked_until; }
  void failed(int64_t now) {
    if (now >= reset_at) {
      reset_at = now + 60000;
      failures = 0;
    }
    if (++failures >= 6) {
      blocked_until = now + 30000;
      failures = 0;
    }
  }
};

struct Rescue {
  int64_t until{0};
  bool active(int64_t now) const { return now < until; }
  bool open(bool connected, int64_t now) {
    if (connected || active(now)) return false;
    until = now + 300000;
    return true;
  }
  bool close_if_needed(bool connected, int64_t now) {
    if (!until || (!connected && active(now))) return false;
    until = 0;
    return true;
  }
};

// Les repères ne peuvent être mémorisés qu'à partir d'une mesure fraîche.
inline bool valid_setting(int index, float value, float empty, float full, float distance, bool fresh) {
  constexpr float low[] = {0.01f, 0.5f, 0, 5, 2};
  constexpr float high[] = {10, 100, 100, 130, 120};
  constexpr float scale[] = {100, 2, 1, 2, 2};
  if (index < 0 || index >= 5 || !std::isfinite(value) || value < low[index] || value > high[index])
    return false;
  float units = value * scale[index];
  if (std::abs(units - std::round(units)) > 0.0001f) return false;
  if (index < 3) return true;
  if (!fresh || !std::isfinite(distance) || value != std::round(distance * 2) / 2) return false;
  return index == 3 ? value >= full + 1 : value <= empty - 1;
}

// Contraint le Digest ESPHome à la ressource demandée et à un défi émis par cette carte.
struct Proof {
  View nonce;
  View realm;
  uint32_t count{0};

  bool parse(View header, View path) {
    if (!header.starts_with("Digest ")) return false;
    header.remove_prefix(7);
    unsigned seen = 0;
    while (!header.empty()) {
      while (!header.empty() && (header.front() == ' ' || header.front() == ',')) header.remove_prefix(1);
      const auto eq = header.find('=');
      if (eq == View::npos || eq == 0) return false;
      auto name = header.substr(0, eq);
      if (name.find_first_not_of("abcdefghijklmnopqrstuvwxyz_") != View::npos) return false;
      header.remove_prefix(eq + 1);
      const bool quoted = header.starts_with('"');
      if (quoted) header.remove_prefix(1);
      auto end = header.find(quoted ? '"' : ',');
      if (quoted && end == View::npos) return false;
      auto value = header.substr(0, end);
      header.remove_prefix(value.size() + (quoted ? 1 : 0));
      if (!header.empty() && header.front() != ',') return false;
      unsigned bit = 0;
      if (name == "nonce") {
        bit = 1;
        if (value.size() != 32) return false;
        nonce = value;
      } else if (name == "nc") {
        bit = 2;
        if (value.size() != 8) return false;
        for (char c : value) {
          if (c >= '0' && c <= '9') count = count * 16 + c - '0';
          else if (c >= 'a' && c <= 'f') count = count * 16 + c - 'a' + 10;
          else if (c >= 'A' && c <= 'F') count = count * 16 + c - 'A' + 10;
          else return false;
        }
      } else if (name == "uri") {
        bit = 4;
        if (value != path) return false;
      } else if (name == "realm") {
        bit = 8;
        if (value != realm_for(Area::HOME) && value != realm_for(Area::ADMIN)) return false;
        realm = value;
      } else if (name == "qop") {
        bit = 16;
        if (value != "auth") return false;
      }
      if (seen & bit) return false;
      seen |= bit;
    }
    return seen == 31 && count > 0;
  }
};

struct Challenge {
  char nonce[33]{};
  uint32_t last{0};
  int64_t until{0};
  Area area{Area::HOME};

  bool accept(const Proof &proof, Area requested, int64_t now) {
    if (now >= until || requested != area || proof.realm != realm_for(area) ||
        proof.nonce != nonce || proof.count <= last) return false;
    last = proof.count;
    return true;
  }
};
}  // namespace esphome::granulo_web

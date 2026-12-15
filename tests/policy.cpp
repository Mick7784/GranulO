// Exercice local de la même politique que celle compilée sur la carte.
#include "../components/granulo_web/policy.h"
#include <cassert>
#include <cstring>
#include <string>

using namespace esphome::granulo_web;

int main() {
  for (auto key : {"court", "admin-exemple", "lecture-exemple", "secours-exemple"})
    assert(!distinct_wifi_key(key, "admin-exemple", "lecture-exemple", "secours-exemple"));
  assert(distinct_wifi_key("wifi-exemple", "admin-exemple", "lecture-exemple", "secours-exemple"));
  assert(!distinct_wifi_key(std::string(64, 'x'), "a", "b", "c"));
  for (auto role : {Role::NONE, Role::VIEWER, Role::ADMIN}) {
    for (bool ap : {false, true}) {
      for (bool post : {false, true}) {
        for (auto path : {"/", "/state", "/settings", "/wifi", "/other", "/admin/", "/admin/state", "/admin/settings"}) {
          auto route = authorize(role, ap, post, path, true);
          if (role == Role::NONE || (role == Role::VIEWER && (ap || post)))
            assert(route == Route::DENIED);
          if (post) assert(authorize(role, ap, true, path, false) == Route::DENIED);
          if (View(path).starts_with("/admin/") && (ap || role != Role::ADMIN)) assert(route == Route::DENIED);
          if (route == Route::SETTINGS) assert(!ap && post && role == Role::ADMIN &&
                                               (View(path) == "/settings" || View(path) == "/admin/settings"));
          if (route == Route::WIFI) assert(ap && post && role == Role::ADMIN && View(path) == "/wifi");
          if (View(path) == "/other") assert(route == Route::DENIED);
        }
      }
    }
  }
  assert(authorize(Role::VIEWER, false, false, "/state", true) == Route::STATE);
  assert(authorize(Role::ADMIN, false, false, "/admin/", true) == Route::DASHBOARD);
  assert(authorize(Role::ADMIN, false, false, "/admin/state", true) == Route::STATE);
  assert(authorize(Role::ADMIN, false, true, "/admin/settings", true) == Route::SETTINGS);
  assert(authorize(Role::ADMIN, false, true, "/admin/wifi", true) == Route::DENIED);
  assert(authorize(Role::ADMIN, false, true, "/settings", true) == Route::SETTINGS);
  assert(authorize(Role::ADMIN, true, true, "/wifi", true) == Route::WIFI);
  assert(authorize(Role::ADMIN, true, false, "/state", true) == Route::DENIED);
  assert(authorize(Role::ADMIN, false, true, "/wifi", true) == Route::DENIED);
  assert(authorize(Role::ADMIN, false, false, "/settings", true) == Route::DENIED);

  assert(valid_setting(0, 0.62f, 60, 10, 28, false));
  assert(valid_setting(1, 15.5f, 60, 10, 28, false));
  assert(valid_setting(2, 100, 60, 10, 28, true));
  assert(valid_setting(3, 25.5f, 60, 10, 25.4f, true));
  assert(valid_setting(4, 25.5f, 60, 10, 25.4f, true));
  // Trémie remplie jusqu'au capteur : le plein peut valoir 0.
  assert(valid_setting(4, 0, 60, 10, 0.2f, true));
  assert(valid_setting(4, 0.5f, 60, 10, 0.3f, true));
  for (int i = 0; i < 5; i++) {
    assert(!valid_setting(i, NAN, 60, 10, 28, true));
    assert(!valid_setting(i, 140, 60, 10, 28, true));
    assert(!valid_setting(i, -1, 60, 10, 28, true));
    assert(!valid_setting(i, 5.003f, 60, 10, 28, true));
  }
  assert(!valid_setting(3, 10, 60, 10, 10, true));
  assert(!valid_setting(4, 60, 60, 10, 60, true));
  assert(!valid_setting(4, 15, 60, 10, 28, true));
  assert(!valid_setting(4, 15, 60, 10, 15, false));
  assert(!valid_setting(5, 15, 60, 10, 15, true));

  Rescue rescue;
  assert(!rescue.open(true, 1));
  assert(rescue.open(false, 10));
  assert(!rescue.open(false, 599));
  assert(rescue.active(300009));
  assert(!rescue.active(300010));
  assert(rescue.close_if_needed(false, 300010));
  assert(!rescue.close_if_needed(false, 300011));
  assert(rescue.open(false, 300012));
  assert(rescue.close_if_needed(true, 300020));
  assert(!rescue.active(300021));

  Attempts attempts;
  for (int i = 0; i < 5; i++) attempts.failed(10 + i);
  assert(!attempts.blocked(15));
  attempts.failed(15);
  assert(attempts.blocked(30014));
  assert(!attempts.blocked(30015));
  for (int i = 0; i < 5; i++) attempts.failed(31000 + i);
  attempts.failed(60010);
  assert(!attempts.blocked(60010));

  Challenge slot{};
  std::strcpy(slot.nonce, "0123456789abcdef0123456789abcdef");
  slot.until = 99;
  const std::string fields = R"(Digest realm="GranulO", nonce="0123456789abcdef0123456789abcdef", uri="/state", qop=auth, nc=00000001)";
  Proof proof{};
  assert(proof.parse(fields, "/state"));
  assert(!Proof{}.parse(fields, "/"));
  assert(!Proof{}.parse(fields + ", nc=00000001", "/state"));
  assert(!slot.accept(proof, Area::PORTAL, 1));
  assert(!slot.accept(proof, Area::ADMIN, 1));
  assert(slot.accept(proof, Area::HOME, 1));
  assert(!slot.accept(proof, Area::HOME, 2));
  proof.count++;
  assert(!slot.accept(proof, Area::HOME, 99));
  slot.area = Area::ADMIN;
  assert(!slot.accept(proof, Area::ADMIN, 2));
  proof.realm = realm_for(Area::ADMIN);
  assert(slot.accept(proof, Area::ADMIN, 2));
}

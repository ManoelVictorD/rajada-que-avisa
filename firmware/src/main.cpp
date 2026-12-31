// Rajada que Avisa - firmware ESP32.
// Anemometro de copos com contato reed e resistor de supervisao de
// fim de linha lido no ADC: pulso conta a volta, banda fora do
// esperado e cabo rompido ou curto (sem leitura, nunca calmo). A
// rajada de 3 segundos e cruzada com o limiar da estrutura vigiada:
// LED por estado, buzzer em recolher/critico/sem leitura, botao
// reconhece e silencia, pagina na rede local com token para
// reconhecer/silenciar. Sem secrets.h: modo offline, sem credencial
// padrao. OTA desligado (docs/FIRMWARE.md). Watchdog ligado.
#include <Arduino.h>
#include "esp09_guard.h"
#include "esp09_ota.h"
#include <Preferences.h>
#include <esp_system.h>
#include <esp_task_wdt.h>

#include "rajada.h"

#if __has_include("secrets.h")
#include "secrets.h"
#define RAJADA_TEM_REDE 1
#include <HTTPClient.h>
#include <WebServer.h>
#include <WiFi.h>
#include <mbedtls/md.h>
#else
#define RAJADA_TEM_REDE 0
#endif

#ifndef RAJADA_ESTRUTURA
#define RAJADA_ESTRUTURA 1  // 1 = toldo e placa (ver rajada.h)
#endif
#ifndef RAJADA_CRITICO_DECIMOS
#define RAJADA_CRITICO_DECIMOS 0  // 0 = limiar padrao da estrutura
#endif
#ifndef RAJADA_FATOR_DECIMOS_POR_HZ
#define RAJADA_FATOR_DECIMOS_POR_HZ 24  // 2,4 km/h por pulso/s, calibrar
#endif

namespace {

constexpr int kPinoSensorAdc = 34;  // reed com supervisao (somente entrada)
constexpr int kPinoBotao = 26;      // botao de reconhecimento, INPUT_PULLUP
constexpr int kPinoLedVerde = 25;
constexpr int kPinoLedAmarelo = 33;
constexpr int kPinoLedVermelho = 32;
constexpr int kPinoBuzzer = 14;
constexpr uint32_t kBaldeMs = 500;          // 6 baldes = janela de 3 s
constexpr uint8_t kBaldes = 6;
constexpr uint32_t kSilencioMs = 30UL * 60UL * 1000UL;
constexpr uint32_t kFalhaSustentadaMs = 2000;

Preferences prefs;
rajada::Persistido persistido;
rajada::Estado estadoAtual = rajada::Estado::SemLeitura;
rajada::Limiares limiares = rajada::limiaresComCriticoProprio(
    static_cast<rajada::Estrutura>(RAJADA_ESTRUTURA), RAJADA_CRITICO_DECIMOS);
uint16_t rajadaAtualDecimos = 0;
uint32_t baldes[kBaldes] = {};
uint8_t baldeAtual = 0;
uint32_t ultimoBaldeMs = 0;
uint32_t ultimoBipMs = 0;
uint32_t silencioAteMs = 0;
uint32_t falhaDesdeMs = 0;
bool emFalha = true;
rajada::Banda bandaAnterior = rajada::Banda::Falha;
bool botaoAnterior = true;
uint32_t botaoDesdeMs = 0;

#if RAJADA_TEM_REDE
WebServer servidor(80);
bool redeNoAr = false;
#endif

void salvar() {
  prefs.putUShort("maior", persistido.maiorRajadaDecimos);
  prefs.putUInt("alertas", persistido.alertas);
  prefs.putUInt("reconh", persistido.reconhecimentos);
  prefs.putUInt("estado", persistido.ultimoEstado);
}

void reconhecer(uint32_t agora) {
  persistido.reconhecimentos++;
  silencioAteMs = agora + kSilencioMs;
  salvar();
  Serial.println("alerta reconhecido: buzzer silenciado por 30 min");
}

void aplicarSaidas(uint32_t agora) {
  const uint8_t sev = rajada::severidade(estadoAtual);
  digitalWrite(kPinoLedVerde, sev == 0 ? HIGH : LOW);
  digitalWrite(kPinoLedAmarelo, sev == 1 ? HIGH : LOW);
  digitalWrite(kPinoLedVermelho, sev >= 2 ? HIGH : LOW);
  const bool silenciado = silencioAteMs != 0 &&
      static_cast<int32_t>(silencioAteMs - agora) > 0;
  if (sev >= 2 && !silenciado &&
      rajada::decorridoMs(ultimoBipMs, agora) >= 5000) {
    ultimoBipMs = agora;
    tone(kPinoBuzzer, estadoAtual == rajada::Estado::Critico ? 2200 : 1600, 180);
  }
}

#if RAJADA_TEM_REDE
bool autorizado() {
  const String token = servidor.header("X-Rajada-Token");
  return rajada::tokenConfere(RAJADA_TOKEN, token.c_str());
}

String jsonStatus(uint32_t agora) {
  String json = "{";
  json += "\"estado\":\""; json += rajada::nomeEstado(estadoAtual); json += "\",";
  json += "\"rajada_kmh\":"; json += String(rajadaAtualDecimos / 10.0, 1); json += ",";
  json += "\"maior_rajada_kmh\":"; json += String(persistido.maiorRajadaDecimos / 10.0, 1); json += ",";
  json += "\"limiar_critico_kmh\":"; json += String(limiares.criticoDecimos / 10.0, 1); json += ",";
  json += "\"alertas\":"; json += String(persistido.alertas); json += ",";
  json += "\"reconhecimentos\":"; json += String(persistido.reconhecimentos);
  json += ",\"uptime_ms\":"; json += String(agora);
  json += "}";
  return json;
}

void enviarWebhookSeConfigurado() {
#ifdef RAJADA_WEBHOOK_URL
  if (!rajada::urlLocalSegura(RAJADA_WEBHOOK_URL)) {
    Serial.println("webhook recusado: endereco nao e privado/local");
    return;
  }
  const String corpo = jsonStatus(millis());
  unsigned char resumo[32];
  mbedtls_md_context_t ctx;
  mbedtls_md_init(&ctx);
  const bool assinado =
      mbedtls_md_setup(&ctx, mbedtls_md_info_from_type(MBEDTLS_MD_SHA256), 1) == 0 &&
      mbedtls_md_hmac_starts(&ctx, reinterpret_cast<const unsigned char*>(RAJADA_TOKEN),
                             strlen(RAJADA_TOKEN)) == 0 &&
      mbedtls_md_hmac_update(&ctx, reinterpret_cast<const unsigned char*>(corpo.c_str()),
                             corpo.length()) == 0 &&
      mbedtls_md_hmac_finish(&ctx, resumo) == 0;
  mbedtls_md_free(&ctx);
  if (!assinado) return;
  char assinatura[65];
  for (int i = 0; i < 32; ++i) snprintf(assinatura + i * 2, 3, "%02x", resumo[i]);
  HTTPClient http;
  http.setTimeout(3000);
  if (http.begin(RAJADA_WEBHOOK_URL)) {
    http.addHeader("Content-Type", "application/json");
    http.addHeader("X-Rajada-Signature", String("sha256=") + assinatura);
    http.POST(corpo);
    http.end();
  }
#endif
}

void iniciarRede() {
  WiFi.mode(WIFI_STA);
  WiFi.begin(RAJADA_WIFI_SSID, RAJADA_WIFI_SENHA);
  const uint32_t limite = millis() + 20000;
  while (WiFi.status() != WL_CONNECTED &&
         static_cast<int32_t>(limite - millis()) > 0) {
    delay(250);
    esp_task_wdt_reset();
  }
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("sem Wi-Fi: seguindo offline (LED, buzzer, botao)");
    return;
  }
  redeNoAr = true;
  const char* cabecalhos[] = {"X-Rajada-Token"};
  servidor.collectHeaders(cabecalhos, 1);
  servidor.on("/status", HTTP_GET, []() {
    servidor.send(200, "application/json", jsonStatus(millis()));
  });
  servidor.on("/", HTTP_GET, []() {
    String html = "<!doctype html><html lang=\"pt-BR\"><meta charset=\"utf-8\">"
                  "<meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">"
                  "<title>Rajada que Avisa</title><h1>Rajada que Avisa</h1><p>Estado: ";
    html += rajada::nomeEstado(estadoAtual);
    html += "</p><p>Rajada: ";
    html += String(rajadaAtualDecimos / 10.0, 1);
    html += " km/h. Maior rajada: ";
    html += String(persistido.maiorRajadaDecimos / 10.0, 1);
    html += " km/h.</p><p>Para reconhecer ou silenciar, use POST com o cabecalho X-Rajada-Token.</p></html>";
    servidor.send(200, "text/html; charset=utf-8", html);
  });
  servidor.on("/reconhecer", HTTP_POST, []() {
    if (!autorizado()) { servidor.send(401, "application/json", "{\"erro\":\"token\"}"); return; }
    reconhecer(millis());
    servidor.send(200, "application/json", jsonStatus(millis()));
  });
  servidor.on("/silenciar", HTTP_POST, []() {
    if (!autorizado()) { servidor.send(401, "application/json", "{\"erro\":\"token\"}"); return; }
    silencioAteMs = millis() + kSilencioMs;
    servidor.send(200, "application/json", "{\"silenciado_minutos\":30}");
  });
  servidor.onNotFound([]() { servidor.send(404, "application/json", "{\"erro\":\"nao-encontrado\"}"); });
  servidor.begin();
  Serial.print("rede local no ar: http://");
  Serial.println(WiFi.localIP());
}
#endif  // RAJADA_TEM_REDE

// Le o ADC, conta o pulso na transicao aberto -> fechado e marca
// falha sustentada fora das bandas de supervisao.
void amostrarSensor(uint32_t agora) {
  const rajada::Banda banda = rajada::bandaSupervisao(analogRead(kPinoSensorAdc));
  if (banda == rajada::Banda::Falha) {
    if (!emFalha) {
      emFalha = true;
      falhaDesdeMs = agora;
    }
  } else {
    emFalha = false;
    if (banda == rajada::Banda::Fechado && bandaAnterior == rajada::Banda::Aberto) {
      baldes[baldeAtual]++;
    }
  }
  bandaAnterior = banda;
}

// A cada balde de 500 ms: gira a janela de 3 s, calcula a rajada e
// classifica com histerese. Falha sustentada vira sem leitura.
void avaliar(uint32_t agora) {
  baldeAtual = static_cast<uint8_t>((baldeAtual + 1) % kBaldes);
  baldes[baldeAtual] = 0;
  uint32_t pulsos = 0;
  for (uint8_t i = 0; i < kBaldes; i++) pulsos += baldes[i];
  rajadaAtualDecimos = rajada::pulsosParaDecimos(
      pulsos, kBaldeMs * kBaldes, RAJADA_FATOR_DECIMOS_POR_HZ);
  const bool leituraOk =
      !(emFalha && rajada::decorridoMs(falhaDesdeMs, agora) >= kFalhaSustentadaMs);
  if (leituraOk && rajadaAtualDecimos > persistido.maiorRajadaDecimos + 10) {
    persistido.maiorRajadaDecimos = rajadaAtualDecimos;
    salvar();
  }
  const rajada::Estado novo = rajada::estadoComHisterese(
      estadoAtual, limiares, rajadaAtualDecimos, leituraOk);
  if (novo != estadoAtual) {
    estadoAtual = novo;
    persistido.ultimoEstado = static_cast<uint32_t>(novo);
    if (rajada::severidade(novo) >= 2) persistido.alertas++;
    salvar();
    Serial.print("estado: ");
    Serial.print(rajada::nomeEstado(novo));
    Serial.print(" rajada_kmh=");
    Serial.println(rajadaAtualDecimos / 10.0, 1);
#if RAJADA_TEM_REDE
    if (redeNoAr && rajada::severidade(novo) >= 2) enviarWebhookSeConfigurado();
#endif
  }
  aplicarSaidas(agora);
}

}  // namespace

// ESP-09 (2026-12-21): sequencia monotonica de versao persistida em
// NVS (anti-rollback). Downgrade detectado na partida fica registrado
// e sinalizado; a recusa na instalacao exige OTA assinado A/B e
// secure boot em hardware, aberto nomeado em docs/ESPECIALISTAS.md.
// O alerta local nunca e desligado por isto: aparelho de seguranca
// mudo e pior que aparelho em versao antiga sinalizada.
static constexpr uint32_t kFirmwareSeqEsp09 = 2;
static bool g_downgrade_detectado_esp09 = false;
static void VerificarAntiRollbackEsp09() {
  Preferences prefs_esp09;
  prefs_esp09.begin("esp09", false);
  const uint32_t persistida = prefs_esp09.getUInt("fw_seq", 0);
  if (rajada::DecidirVersao(kFirmwareSeqEsp09, persistida) ==
      rajada::DecisaoVersao::kDowngradeRecusado) {
    g_downgrade_detectado_esp09 = true;
    Serial.println("ESP-09: downgrade recusado, sequencia persistida maior");
  }
  // A sequencia persistida so avanca na confirmacao de saude da
  // imagem (Esp09OtaSaudeTick no loop): imagem nova que nao
  // confirma retorna a anterior sem virar downgrade.
  prefs_esp09.end();
  Serial.printf("ESP-09: sequencia %u, downgrade detectado: %s\n",
                static_cast<unsigned>(kFirmwareSeqEsp09),
                g_downgrade_detectado_esp09 ? "sim" : "nao");
}

void setup() {
  VerificarAntiRollbackEsp09();
  Serial.begin(115200);
  // Motivo do ultimo reinicio (ESP-09): brownout, watchdog e panico
  // ficam visiveis no serial, nunca reinicio silencioso sem causa.
  Serial.print("motivo do reinicio (esp_reset_reason): ");
  Serial.println(static_cast<int>(esp_reset_reason()));
  pinMode(kPinoBotao, INPUT_PULLUP);
  pinMode(kPinoLedVerde, OUTPUT);
  pinMode(kPinoLedAmarelo, OUTPUT);
  pinMode(kPinoLedVermelho, OUTPUT);
  pinMode(kPinoBuzzer, OUTPUT);
  analogReadResolution(12);

  prefs.begin("rajada", false);
  persistido.maiorRajadaDecimos = prefs.getUShort("maior", 0);
  persistido.alertas = prefs.getUInt("alertas", 0);
  persistido.reconhecimentos = prefs.getUInt("reconh", 0);
  persistido.ultimoEstado = prefs.getUInt("estado", 4);
  Serial.print("maior rajada gravada (km/h): ");
  Serial.println(persistido.maiorRajadaDecimos / 10.0, 1);

  esp_task_wdt_config_t wdt = {};
  wdt.timeout_ms = 30000;
  wdt.trigger_panic = true;
  esp_task_wdt_init(&wdt);
  esp_task_wdt_add(nullptr);

#if RAJADA_TEM_REDE
  iniciarRede();
#else
  Serial.println("modo offline (sem secrets.h): LED, buzzer e botao");
#endif
  ultimoBaldeMs = millis();
  falhaDesdeMs = millis();
}

void loop() {
  rajada::ota_aparelho::Esp09OtaSaudeTick(kFirmwareSeqEsp09);
  esp_task_wdt_reset();
  const uint32_t agora = millis();
  amostrarSensor(agora);
  if (rajada::decorridoMs(ultimoBaldeMs, agora) >= kBaldeMs) {
    ultimoBaldeMs = agora;
    avaliar(agora);
  }
  const bool botao = digitalRead(kPinoBotao) == LOW;
  if (botao && !botaoAnterior) botaoDesdeMs = agora;
  if (!botao && botaoAnterior && rajada::decorridoMs(botaoDesdeMs, agora) >= 800) {
    reconhecer(agora);  // segurar 0,8 s: evita toque acidental
  }
  botaoAnterior = botao;
#if RAJADA_TEM_REDE
  if (redeNoAr) servidor.handleClient();
#endif
  delay(5);
}

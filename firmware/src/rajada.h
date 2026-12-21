#pragma once
#include <cstdint>
#include <cstddef>

// Nucleo puro do Rajada que Avisa (sem Arduino): testavel no host.
// A rajada e classificada contra o limiar da estrutura vigiada, em
// decimos de km/h para nao depender de ponto flutuante. Limiares
// padrao sao valores de projeto ajustaveis, nao norma estrutural.
// Sem leitura (cabo rompido ou curto na supervisao) nunca vira calmo.
namespace rajada {

enum class Estado : uint8_t {
  Calmo = 0,
  Atencao = 1,
  Recolher = 2,
  Critico = 3,
  SemLeitura = 4,
};

enum class Estrutura : uint8_t {
  ObjetoSolto = 0,
  ToldoEPlaca = 1,
  EquipamentoExterno = 2,
  CoberturaLeve = 3,
  AndaimeETapume = 4,
  Outro = 5,
};

struct Limiares {
  uint16_t atencaoDecimos;
  uint16_t recolherDecimos;
  uint16_t criticoDecimos;
};

Limiares limiaresDe(Estrutura estrutura);
// Limiar critico proprio do dono (decimos de km/h, 200 a 2000):
// atencao 60%, recolher 80%. Fora da faixa, devolve o padrao.
Limiares limiaresComCriticoProprio(Estrutura estrutura, uint16_t criticoDecimos);

Estado classificar(Estrutura estrutura, uint16_t rajadaDecimos, bool leituraOk);
Estado classificarComLimiares(const Limiares& limiares, uint16_t rajadaDecimos, bool leituraOk);
const char* nomeEstado(Estado estado);
uint8_t severidade(Estado estado);

// Histerese anti-oscilacao: descer de estado exige ficar margem
// abaixo do limiar do estado atual. Subir e imediato.
Estado estadoComHisterese(Estado anterior, const Limiares& limiares,
                          uint16_t rajadaDecimos, bool leituraOk,
                          uint16_t margemDecimos = 50);

// Anemometro de pulso: decimos de km/h a partir de pulsos na janela
// e do fator de calibracao em decimos de km/h por pulso por segundo
// (padrao de projeto 24, ou seja 2,4 km/h por Hz; conferir no sensor).
uint16_t pulsosParaDecimos(uint32_t pulsos, uint32_t janelaMs,
                           uint16_t fatorDecimosPorHz = 24);

// Supervisao do reed por resistor de fim de linha no ADC de 12 bits.
enum class Banda : uint8_t { Falha = 0, Fechado = 1, Aberto = 2 };
Banda bandaSupervisao(int leituraAdc);

// Relogio monotonico com volta de 32 bits (millis do ESP32).
uint32_t decorridoMs(uint32_t inicioMs, uint32_t agoraMs);

// Comparacao de token em tempo constante (sem vazamento por prefixo).
bool tokenConfere(const char* esperado, const char* recebido);

// Webhook so para endereco privado/local (anti-SSRF na rede de casa).
bool ipv4Privado(uint8_t a, uint8_t b, uint8_t c, uint8_t d);
bool urlLocalSegura(const char* url);

// Estado persistido minimo (NVS): maior rajada, alertas, estado.
struct Persistido {
  uint16_t maiorRajadaDecimos = 0;
  uint32_t alertas = 0;
  uint32_t reconhecimentos = 0;
  uint32_t ultimoEstado = 4;
};

}  // namespace rajada

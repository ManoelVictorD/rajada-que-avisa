#include "rajada.h"

#include <cstring>

namespace rajada {

Limiares limiaresDe(Estrutura estrutura) {
  switch (estrutura) {
    case Estrutura::ObjetoSolto: return {350, 500, 650};
    case Estrutura::ToldoEPlaca: return {400, 550, 700};
    case Estrutura::EquipamentoExterno: return {450, 650, 850};
    case Estrutura::CoberturaLeve: return {500, 700, 900};
    case Estrutura::AndaimeETapume: return {550, 750, 950};
    case Estrutura::Outro: return {450, 650, 850};
  }
  return {450, 650, 850};
}

Limiares limiaresComCriticoProprio(Estrutura estrutura, uint16_t criticoDecimos) {
  if (criticoDecimos < 200 || criticoDecimos > 2000) return limiaresDe(estrutura);
  return {static_cast<uint16_t>(criticoDecimos * 6 / 10),
          static_cast<uint16_t>(criticoDecimos * 8 / 10),
          criticoDecimos};
}

Estado classificarComLimiares(const Limiares& limiares, uint16_t rajadaDecimos, bool leituraOk) {
  if (!leituraOk) return Estado::SemLeitura;
  if (rajadaDecimos >= limiares.criticoDecimos) return Estado::Critico;
  if (rajadaDecimos >= limiares.recolherDecimos) return Estado::Recolher;
  if (rajadaDecimos >= limiares.atencaoDecimos) return Estado::Atencao;
  return Estado::Calmo;
}

Estado classificar(Estrutura estrutura, uint16_t rajadaDecimos, bool leituraOk) {
  return classificarComLimiares(limiaresDe(estrutura), rajadaDecimos, leituraOk);
}

const char* nomeEstado(Estado estado) {
  switch (estado) {
    case Estado::Calmo: return "calmo";
    case Estado::Atencao: return "atencao";
    case Estado::Recolher: return "recolher";
    case Estado::Critico: return "critico";
    case Estado::SemLeitura: return "sem-leitura";
  }
  return "sem-leitura";
}

uint8_t severidade(Estado estado) {
  switch (estado) {
    case Estado::Calmo: return 0;
    case Estado::Atencao: return 1;
    case Estado::Recolher: return 2;
    case Estado::Critico: return 3;
    case Estado::SemLeitura: return 2;
  }
  return 2;
}

Estado estadoComHisterese(Estado anterior, const Limiares& limiares,
                          uint16_t rajadaDecimos, bool leituraOk,
                          uint16_t margemDecimos) {
  const Estado atual = classificarComLimiares(limiares, rajadaDecimos, leituraOk);
  if (atual == Estado::SemLeitura || anterior == Estado::SemLeitura) return atual;
  if (static_cast<uint8_t>(atual) >= static_cast<uint8_t>(anterior)) return atual;
  uint16_t limiarDoAnterior = limiares.atencaoDecimos;
  if (anterior == Estado::Critico) limiarDoAnterior = limiares.criticoDecimos;
  if (anterior == Estado::Recolher) limiarDoAnterior = limiares.recolherDecimos;
  const uint16_t margem = margemDecimos > 300 ? 300 : margemDecimos;
  if (rajadaDecimos + margem >= limiarDoAnterior) return anterior;
  return atual;
}

uint16_t pulsosParaDecimos(uint32_t pulsos, uint32_t janelaMs, uint16_t fatorDecimosPorHz) {
  if (janelaMs == 0 || fatorDecimosPorHz == 0 || fatorDecimosPorHz > 200) return 0;
  const uint64_t decimos = (static_cast<uint64_t>(pulsos) * fatorDecimosPorHz * 1000ULL) / janelaMs;
  return decimos > 3000 ? 3000 : static_cast<uint16_t>(decimos);
}

Banda bandaSupervisao(int leituraAdc) {
  const int l = leituraAdc < 0 ? 0 : (leituraAdc > 4095 ? 4095 : leituraAdc);
  if (l <= 300) return Banda::Falha;
  if (l <= 1500) return Banda::Fechado;
  if (l <= 3300) return Banda::Aberto;
  return Banda::Falha;
}

uint32_t decorridoMs(uint32_t inicioMs, uint32_t agoraMs) {
  // Aritmetica modular: correta mesmo com a volta dos 32 bits.
  return agoraMs - inicioMs;
}

bool tokenConfere(const char* esperado, const char* recebido) {
  if (esperado == nullptr || recebido == nullptr) return false;
  const size_t tamEsperado = std::strlen(esperado);
  const size_t tamRecebido = std::strlen(recebido);
  if (tamEsperado == 0 || tamEsperado < 16) return false;
  uint8_t diferenca = (tamEsperado == tamRecebido) ? 0 : 1;
  const size_t maior = tamEsperado > tamRecebido ? tamEsperado : tamRecebido;
  for (size_t i = 0; i < maior; i++) {
    const char a = i < tamEsperado ? esperado[i] : '\0';
    const char b = i < tamRecebido ? recebido[i] : '\0';
    diferenca |= static_cast<uint8_t>(a ^ b);
  }
  return diferenca == 0;
}

bool ipv4Privado(uint8_t a, uint8_t b, uint8_t /*c*/, uint8_t /*d*/) {
  if (a == 10) return true;
  if (a == 172 && b >= 16 && b <= 31) return true;
  if (a == 192 && b == 168) return true;
  if (a == 127) return true;
  return false;
}

bool urlLocalSegura(const char* url) {
  if (url == nullptr) return false;
  const char* prefixo = "http://";
  if (std::strncmp(url, prefixo, 7) != 0) return false;
  const char* host = url + 7;
  unsigned octetos[4] = {0, 0, 0, 0};
  int parte = 0;
  int digitos = 0;
  for (const char* p = host;; p++) {
    if (*p >= '0' && *p <= '9') {
      octetos[parte] = octetos[parte] * 10 + static_cast<unsigned>(*p - '0');
      if (octetos[parte] > 255) return false;
      digitos++;
    } else if (*p == '.' && digitos > 0 && parte < 3) {
      parte++;
      digitos = 0;
    } else if ((*p == ':' || *p == '/' || *p == '\0') && parte == 3 && digitos > 0) {
      break;
    } else {
      return false;
    }
  }
  return ipv4Privado(static_cast<uint8_t>(octetos[0]), static_cast<uint8_t>(octetos[1]),
                     static_cast<uint8_t>(octetos[2]), static_cast<uint8_t>(octetos[3]));
}

}  // namespace rajada

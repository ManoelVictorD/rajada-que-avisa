#include <unity.h>

#include "rajada.h"

using rajada::Estado;
using rajada::Estrutura;

void setUp() {}
void tearDown() {}

void test_limiares_toldo() {
  const rajada::Limiares l = rajada::limiaresDe(Estrutura::ToldoEPlaca);
  TEST_ASSERT_EQUAL_UINT16(400, l.atencaoDecimos);
  TEST_ASSERT_EQUAL_UINT16(550, l.recolherDecimos);
  TEST_ASSERT_EQUAL_UINT16(700, l.criticoDecimos);
}
void test_calmo_e_atencao() {
  TEST_ASSERT_EQUAL(Estado::Calmo, rajada::classificar(Estrutura::ToldoEPlaca, 399, true));
  TEST_ASSERT_EQUAL(Estado::Atencao, rajada::classificar(Estrutura::ToldoEPlaca, 400, true));
  TEST_ASSERT_EQUAL(Estado::Atencao, rajada::classificar(Estrutura::ToldoEPlaca, 549, true));
}
void test_recolher_e_critico() {
  TEST_ASSERT_EQUAL(Estado::Recolher, rajada::classificar(Estrutura::ToldoEPlaca, 550, true));
  TEST_ASSERT_EQUAL(Estado::Critico, rajada::classificar(Estrutura::ToldoEPlaca, 700, true));
  TEST_ASSERT_EQUAL(Estado::Critico, rajada::classificar(Estrutura::ToldoEPlaca, 1400, true));
}
void test_mesma_rajada_estruturas_diferentes() {
  TEST_ASSERT_EQUAL(Estado::Critico, rajada::classificar(Estrutura::ObjetoSolto, 660, true));
  TEST_ASSERT_EQUAL(Estado::Atencao, rajada::classificar(Estrutura::AndaimeETapume, 660, true));
}
void test_sem_leitura_nunca_calmo() {
  TEST_ASSERT_EQUAL(Estado::SemLeitura, rajada::classificar(Estrutura::ToldoEPlaca, 0, false));
  TEST_ASSERT_EQUAL(2, rajada::severidade(Estado::SemLeitura));
}
void test_limiar_proprio() {
  const rajada::Limiares l = rajada::limiaresComCriticoProprio(Estrutura::ToldoEPlaca, 1000);
  TEST_ASSERT_EQUAL_UINT16(600, l.atencaoDecimos);
  TEST_ASSERT_EQUAL_UINT16(800, l.recolherDecimos);
  TEST_ASSERT_EQUAL_UINT16(700, rajada::limiaresComCriticoProprio(Estrutura::ToldoEPlaca, 100).criticoDecimos);
}
void test_histerese() {
  const rajada::Limiares l = rajada::limiaresDe(Estrutura::ToldoEPlaca);
  TEST_ASSERT_EQUAL(Estado::Recolher, rajada::estadoComHisterese(Estado::Recolher, l, 520, true));
  TEST_ASSERT_EQUAL(Estado::Atencao, rajada::estadoComHisterese(Estado::Recolher, l, 490, true));
  TEST_ASSERT_EQUAL(Estado::Critico, rajada::estadoComHisterese(Estado::Calmo, l, 900, true));
  TEST_ASSERT_EQUAL(Estado::SemLeitura, rajada::estadoComHisterese(Estado::Critico, l, 0, false));
}
void test_pulsos() {
  TEST_ASSERT_EQUAL_UINT16(576, rajada::pulsosParaDecimos(72, 3000, 24));
  TEST_ASSERT_EQUAL_UINT16(0, rajada::pulsosParaDecimos(0, 3000, 24));
  TEST_ASSERT_EQUAL_UINT16(0, rajada::pulsosParaDecimos(10, 0, 24));
  TEST_ASSERT_EQUAL_UINT16(3000, rajada::pulsosParaDecimos(100000, 1000, 24));
}
void test_bandas_supervisao() {
  TEST_ASSERT_EQUAL(rajada::Banda::Falha, rajada::bandaSupervisao(0));
  TEST_ASSERT_EQUAL(rajada::Banda::Falha, rajada::bandaSupervisao(300));
  TEST_ASSERT_EQUAL(rajada::Banda::Fechado, rajada::bandaSupervisao(301));
  TEST_ASSERT_EQUAL(rajada::Banda::Aberto, rajada::bandaSupervisao(2400));
  TEST_ASSERT_EQUAL(rajada::Banda::Falha, rajada::bandaSupervisao(4095));
}
void test_nomes_e_severidade() {
  TEST_ASSERT_EQUAL_STRING("critico", rajada::nomeEstado(Estado::Critico));
  TEST_ASSERT_EQUAL_STRING("sem-leitura", rajada::nomeEstado(Estado::SemLeitura));
  TEST_ASSERT_EQUAL(0, rajada::severidade(Estado::Calmo));
  TEST_ASSERT_EQUAL(3, rajada::severidade(Estado::Critico));
}
void test_relogio_com_volta() {
  TEST_ASSERT_EQUAL_UINT32(20, rajada::decorridoMs(0xFFFFFFF6u, 10u));
}
void test_token() {
  TEST_ASSERT_TRUE(rajada::tokenConfere("token-longo-de-teste-123", "token-longo-de-teste-123"));
  TEST_ASSERT_FALSE(rajada::tokenConfere("token-longo-de-teste-123", "token-longo-de-teste-124"));
  TEST_ASSERT_FALSE(rajada::tokenConfere("curto", "curto"));
  TEST_ASSERT_FALSE(rajada::tokenConfere(nullptr, "token-longo-de-teste-123"));
}
void test_url_local() {
  TEST_ASSERT_TRUE(rajada::urlLocalSegura("http://192.168.1.50:8080/rajada"));
  TEST_ASSERT_TRUE(rajada::urlLocalSegura("http://10.0.0.8/hook"));
  TEST_ASSERT_FALSE(rajada::urlLocalSegura("http://8.8.8.8/hook"));
  TEST_ASSERT_FALSE(rajada::urlLocalSegura("https://192.168.1.50/hook"));
  TEST_ASSERT_FALSE(rajada::urlLocalSegura("http://evil.example.com/hook"));
  TEST_ASSERT_FALSE(rajada::urlLocalSegura(nullptr));
  TEST_ASSERT_FALSE(rajada::ipv4Privado(172, 32, 0, 1));
}

int main(int, char**) {
  UNITY_BEGIN();
  RUN_TEST(test_limiares_toldo);
  RUN_TEST(test_calmo_e_atencao);
  RUN_TEST(test_recolher_e_critico);
  RUN_TEST(test_mesma_rajada_estruturas_diferentes);
  RUN_TEST(test_sem_leitura_nunca_calmo);
  RUN_TEST(test_limiar_proprio);
  RUN_TEST(test_histerese);
  RUN_TEST(test_pulsos);
  RUN_TEST(test_bandas_supervisao);
  RUN_TEST(test_nomes_e_severidade);
  RUN_TEST(test_relogio_com_volta);
  RUN_TEST(test_token);
  RUN_TEST(test_url_local);
  return UNITY_END();
}

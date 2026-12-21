# Resposta a incidentes

1. Alerta falso ou ausente: confira calibração e ligação
   (`docs/ligacao.md`); sem leitura deve alertar, nunca calar.
2. Token vazado: troque `RAJADA_TOKEN` em `secrets.h` e regrave o
   aparelho; o token antigo deixa de valer na hora.
3. Segredo no Git: revogue a credencial, depois limpe o histórico e
   registre o ocorrido. Secret scanning e push protection estão
   ligados para barrar antes.
4. Vulnerabilidade no código: canal privado em SECURITY.md.

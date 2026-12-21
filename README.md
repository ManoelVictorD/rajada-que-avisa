# Rajada que Avisa

![Simulador do Rajada que Avisa no computador](web/tests/visual-baselines/desktop.png)

O alerta laranja cobre centenas de municípios de uma vez, mas a
rajada que derruba o toldo, a placa e a cobertura é a da sua rua. O
**Rajada que Avisa** é um ESP32 com anemômetro local que mede a
rajada no ponto e avisa quando ela cruza o limiar da estrutura
vigiada: atenção para preparar, recolher para recolher objetos e
fechar o que abre, crítico para sair da área. Os limiares padrão são
valores de projeto ajustáveis por tipo de estrutura, não norma
estrutural: quem tem cálculo ou manual usa o limiar crítico próprio.

**Simulador sem hardware:** https://manoelvictord.github.io/rajada-que-avisa/

O simulador roda inteiro no navegador: cenários prontos, biruta que
levanta conforme a rajada informada, estruturas monitoradas com
limiar próprio opcional, registro da resposta à rajada com
conferência de fixação obrigatória, histórico local, exportação em
CSV, JSON e texto, e calibração do anemômetro de pulso com a
supervisão do cabo. Nenhum valor da página é medição em tempo real:
é o que você informa na tela.

## Por que agora

Em 19/12/2026, o INMET manteve alerta laranja de tempestade para 675
municípios de RS, SC, PR, MS e SP, com chuva de 50 a 100 mm por dia,
ventos de 60 a 100 km/h, granizo e risco de alagamento, queda de
árvore e falta de energia (INMET, 19/12/2026). Contexto datado, com
validade declarada no código e mecanismo de frescor que reprova o CI
quando vence. Não é dado em tempo real.

Fonte: https://alertas2.inmet.gov.br/

## O aparelho

- Anemômetro de copos com contato reed e resistor de supervisão de
  fim de linha lido no ADC (GPIO 34): pulso conta a volta e banda
  fora do esperado é cabo rompido ou curto. Sem leitura nunca vira
  vento calmo.
- Rajada de 3 segundos cruzada com o limiar da estrutura, com
  histerese para o alarme não piscar na borda do limiar.
- LED verde, amarelo e vermelho por estado; buzzer em recolher,
  crítico e sem leitura; botão segurado reconhece o alerta e
  silencia por 30 minutos, sem apagar a maior rajada registrada.
- Com Wi-Fi configurado pelo dono: página na rede local com rajada,
  estado e maior rajada, reconhecer e silenciar protegidos por token
  em tempo constante, e webhook opcional somente para endereço
  privado da rede de casa.
- Sem configuração: funciona offline. Nenhuma credencial padrão
  existe neste projeto. Segredos ficam em `firmware/src/secrets.h`,
  fora do Git (modelo em `secrets.h.example`).
- Watchdog ligado, OTA desligado por decisão documentada, maior
  rajada e contadores persistidos em NVS.

## Como usar

Simulador: abra o link acima. Para o aparelho:

```bash
cd firmware
pio test -e native     # testes Unity do núcleo
pio run -e esp32dev    # build do firmware ESP32
pio run -e esp32dev -t upload
```

Ligação, calibração e bancada em [docs/ligacao.md](docs/ligacao.md) e
[docs/FIRMWARE.md](docs/FIRMWARE.md). Materiais sem preço de propósito:
preço muda por loja e cidade; confira antes de comprar.

## Desenvolvimento

```bash
npm ci --ignore-scripts
npm test          # núcleo + fuzz determinístico
npm run coverage  # cobertura com piso ratchet medido
npm run mutation  # mutação dirigida, break de 100%
npm run lint
npm run typecheck
npm run quality   # console zero, axe, overflow, regressão visual
npm run perf      # orçamento de tamanho servido
npm run frescor   # validade dos dados datados
```

## Segurança e privacidade

Sem conta, sem nuvem, sem coleta: o simulador guarda estruturas e
respostas só no navegador; o aparelho fala só na rede local do dono.
Modelo de ameaças em [THREAT-MODEL.md](THREAT-MODEL.md), política de
divulgação em [SECURITY.md](SECURITY.md) e privacidade em
[PRIVACY.md](PRIVACY.md).

Canário de detecção (A49): se este endereço for acessado, alguém
copiou o repositório sem ler. Não acesse:
https://oxt9y6imnc2idcr5aio1tdyoc.canarytokens.com/

## Licença

MIT. Veja [LICENSE](LICENSE).

Projeto de Manoel Victor Duarte. Não substitui o alerta oficial do
INMET, a Defesa Civil nem o cálculo da sua estrutura: em tempestade,
siga a orientação oficial e não suba em cobertura nem andaime.

## Documentação

[como a documentação se organiza](docs/DOCUMENTACAO.md), [performance e orçamento](docs/PERFORMANCE.md), [runbook de operação](docs/RUNBOOK.md) e [release e verificação de atestação](docs/RELEASE.md).

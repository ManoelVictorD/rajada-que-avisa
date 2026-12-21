# Modelo de ameaças: Rajada que Avisa

Superfícies: página estática do simulador (GitHub Pages), firmware
ESP32 na rede local do dono e o próprio repositório. Sem conta, sem
nuvem, sem dado pessoal coletado.

## Ativos

- A confiança no alerta: um "calmo" falso com o cabo rompido é o pior
  resultado possível.
- O token local do aparelho (reconhecer e silenciar).
- A rede de casa do dono, que o aparelho não pode virar ponte para
  atacar.
- A integridade do código que outras pessoas vão gravar no ESP32.

## Ameaças e controles

| Ameaça | Controle | Evidência |
|---|---|---|
| Cabo do anemômetro rompido ou em curto lido como vento calmo | Resistor de supervisão de fim de linha: leitura ADC fora das bandas de contato aberto e fechado, sustentada, vira sem leitura com severidade alta e buzzer; nunca calmo | `firmware/src/rajada.cpp`, testes `test_bandas_supervisao` e `test_sem_leitura_nunca_calmo` |
| Rajada oscilando na borda do limiar faz o alarme piscar e o dono desliga tudo | Histerese de 5 km/h nos dois núcleos (JS e C++): subir é imediato, descer exige ficar abaixo da margem | testes de histerese |
| Vizinho na mesma rede reconhece o alerta ou silencia o buzzer | Reconhecer e silenciar exigem token longo, comparação em tempo constante, sem credencial padrão | `tokenConfere`, teste `test_token` |
| Webhook configurado apontando para a internet ou serviço interno alheio (SSRF) | Só endereço IPv4 privado ou loopback, validação no núcleo antes de enviar | `urlLocalSegura`, teste `test_url_local` |
| Segredo do dono vazado no Git | `secrets.h` no `.gitignore`, modelo sem segredo real, gitleaks e secret scanning com push protection | CI, `.gitleaks.toml` com `[extend] useDefault = true` |
| XSS no simulador por nome de estrutura ou histórico importado | Zero `innerHTML` (lint reprova), tudo via `textContent` e `createElement`; CSV com escape de separador e aspas | `eslint.config.js`, teste de CSV |
| Limiar padrão tratado como garantia estrutural | Limiares declarados como valores de projeto ajustáveis em README, simulador, relatório e docs; limiar crítico próprio para quem tem cálculo | `web/src/core.js`, docs/PRODUTO.md |
| Dependência comprometida | Lockfile versionado, `npm ci --ignore-scripts`, audit e dependency review no CI, Dependabot com cooldown | workflows |
| Workflow adulterado ou permissão excessiva | Actions fixadas por SHA, `permissions: contents: read` no topo, zizmor no CI, branch protection | workflows |
| Dado do alerta velho parecendo atual | Fonte, data e validade em `web/src/dados.js`; script de frescor reprova o CI ao vencer | `scripts/frescor-dados.py` |
| Reinício do aparelho apaga a maior rajada e o histórico do tranco | Maior rajada, alertas e reconhecimentos persistidos em NVS; motivo do reinício no serial | `docs/FIRMWARE.md` |
| Cópia do repositório sem leitura (raspagem) | Canário A49 plantado abaixo e no README, nunca acessado pelo projeto | workflow canário |

## Fora de escopo, com motivo

- OTA: desligado. Atualização remota sem assinatura verificada com
  chave do dono seria superfície maior que o benefício para um
  aparelho de quintal; atualização é por cabo, decisão em
  `docs/adr/0001-sem-ota.md`.
- Nuvem e aplicativo: o alerta é local por desenho. Quem quer aviso
  no celular usa o webhook para um serviço da própria rede.
- HIL (hardware in the loop): sem bancada física neste ambiente; a
  lógica é provada em testes nativos e o build ESP32 é provado no CI.
  Roteiro de bancada em `docs/ligacao.md` para quem montar.

## Catálogos (A57-A64)

- A57 cobertura por catálogo: esta matriz é a linha do projeto no
  catálogo de ameaças; classe nova entra aqui na mesma passada.
- A58 ASVS por risco: simulador estático sem autenticação (nível 1);
  interface LAN do aparelho com token tratada como superfície
  autenticada.
- A59 LLM/agente: sem IA Aplicada própria, sem agente e sem MCP
  neste repo; N/A por superfície inexistente.
- A60 KEV e inventário: SBOM CycloneDX no CI, Dependabot com
  cooldown de 7 dias e varredura do programa cruzam KEV com o
  inventário.
- A61 SLSA e proveniência: firmware compilado no CI a partir do
  fonte versionado, actions fixadas por SHA com actions.lock e
  SBOM publicado como artefato do CI.
- A62 superfícies: IoT com trilha própria (token único do dono,
  webhook só para endereço privado, OTA desligado com ADR, debug
  fechado); mobile e desktop empacotados N/A por superfície
  inexistente, responsivo web provado.
- A63 humano: instalação, calibração e reconhecimento são do dono;
  nenhum acesso de terceiro é necessário para operar.
- A64 detecção e resposta exercitada: plano em
  `docs/INCIDENT-RESPONSE.md`, com exercício de sensor sem leitura
  no simulador e no roteiro de bancada da matriz de testes.

## Canário A49

Endereço de detecção plantado de propósito. Não acesse: o acesso
dispara o alerta de cópia sem leitura.
https://oxt9y6imnc2idcr5aio1tdyoc.canarytokens.com/

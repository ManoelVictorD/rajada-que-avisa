# Especialistas por disciplina: rajada-que-avisa (A110)

Camada adicional aos 9 auditores AUD-01 a AUD-09 e à auditoria
mecânica. Nascimento em 21/12/2026, sobre o scaffold elevado no mesmo
dia. Departamento sem superfície é N/A justificado por superfície
inexistente, nunca por improbabilidade.

| ID | Departamento | Veredito | Referência, decisão e evidência |
|---|---|---|---|
| ESP-01 | Produto e requisitos | PASSA | alerta regional não mede a rajada da rua; decisão: medir no ponto e cruzar com o limiar da estrutura, com resposta registrada |
| ESP-02 | Arquitetura | PASSA | núcleo puro JS e C++ espelhado, firmware sem biblioteca externa, web estática sem runtime |
| ESP-03 | UX e design system | PASSA | estação de sinalização com biruta viva, tokens versionados em web/styles.css, estados completos |
| ESP-04 | Front-end | PASSA | textContent apenas, innerHTML proibido por lint, CSP fechada, console zero |
| ESP-05 | Back-end e API | PASSA | interface LAN com token em tempo constante e webhook só privado, documentados e testados |
| ESP-06 | Dados e BI | PASSA | contexto epidemiológico datado com fonte e frescor executável, simulador declarado como simulador |
| ESP-07 | Mobile | PASSA | responsivo web, manifest e service worker provados; app de loja N/A por superfície inexistente |
| ESP-08 | Desktop | N/A | sem app desktop empacotado, superfície inexistente |
| ESP-09 | IoT e embarcado | PARCIAL | anemômetro reed com supervisão de fim de linha, histerese, watchdog, maior rajada em NVS, OTA desligado com ADR; bancada descrita |
| ESP-10 | Cloud, DevOps e SRE | PASSA | CI com PlatformIO e Unity, Pages, uptime horário, custo zero |
| ESP-11 | Segurança ofensiva | PASSA | cabo rompido, oscilação na borda do limiar, token errado, webhook público, CSV hostil e resposta sem conferência de fixação atacados em teste |
| ESP-12 | Segurança defensiva | PASSA | sem credencial padrão, fail-closed, gitleaks, TruffleHog, ZAP, canário A49 |
| ESP-13 | Privacidade e LGPD | PASSA | dado fica no aparelho e no navegador; sem nuvem, sem telemetria de terceiros, sem IA |
| ESP-14 | QA todas as camadas | PASSA | matriz de testes com Unity, node:test, fuzz, mutação, axe e regressão visual |
| ESP-15 | Performance | PASSA | orçamento web medido com ratchet; firmware sem biblioteca externa |
| ESP-16 | Acessibilidade | PASSA | axe nos 3 viewports, contraste AA, teclado provado, aria-live no estado |
| ESP-17 | Código limpo | PASSA | lint e tipos reais, UI abaixo de 500 linhas, resíduo de modelo zero no grep |
| ESP-18 | Documentação e DX | PASSA | README com materiais, ligação, calibração e limites honestos |
| ESP-19 | Release e supply chain | PASSA | Actions por SHA com actions.lock, Dependabot com cooldown, SBOM, Socket, gitleaks e TruffleHog |
| ESP-20 | Observabilidade e incidente | PASSA | status LAN, serial sem segredo, plano de incidente, uptime com issue de alerta |
| ESP-21 | Dados, ML e IA | N/A | sem modelo, ML ou IA própria, superfície inexistente |

Canário A49 presente em README.md e THREAT-MODEL.md, conferido por
leitura de arquivo; URL nunca acessada.

## Práticas itemizadas ESP-08 a ESP-14 (baseline A127/A128, 2026-12-20)

Veredito prática a prática, aplicável onde a superfície existe e N/A
só por superfície inexistente, conferido ao vivo nesta passada.

- ESP-08 Desktop: N/A, sem aplicativo desktop empacotado: superfície inexistente.
- ESP-09 IoT/embarcado: firmware ESP32 com watchdog de 30 segundos, modo seguro sem rede (LED, buzzer e botão), segredo fora do firmware (`secrets.h` do dono, sem credencial padrão), OTA desligado por ADR até existir assinatura verificada, motivo do último reinício registrado no serial (inclui brownout) e uptime no status como heartbeat local; MQTT é N/A sem broker, logo LWT, QoS e ACL de tópico são N/A; TLS é N/A sem cliente TLS, o webhook só aceita endereço privado e o token vai só na rede local; relógio sincronizado antes de validar certificado é N/A sem validação de certificado; secure boot com raiz de confiança é elevação nomeada em `docs/FIRMWARE.md` (queima de eFuse é irreversível e decisão do dono do aparelho); SBOM do firmware coberto pelo SBOM da release.

- ESP-10 Cloud/DevOps/SRE: sem servidor próprio nem nuvem paga; IaC,
  multi-AZ, IAM, cofre de segredo de nuvem, drift e FinOps são N/A por
  superfície inexistente (custo zero, GitHub Pages e Actions). SLO e
  orçamento de erro em `docs/SLO.md`, rollback em `docs/ROLLBACK.md`,
  entrega progressiva com canary de tráfego é N/A sem tráfego próprio:
  a promoção é o merge com CI verde e o rollback é a release anterior.
  Game day de resiliência é N/A sem serviço operado; a resiliência
  provada é a recuperação pela release anterior.
- ESP-11 Segurança ofensiva: superfície mapeada e ameaças em
  `THREAT-MODEL.md` (leitura STRIDE por ativo e fronteira), classes
  IDOR, corrida e exfiltração tratadas conforme a superfície abaixo,
  red team do próprio produto registrado em `docs/TESTE-ADVERSARIO.md`
  quando existe e purple team como validação de detecção pelo canário
  A49 e pelos scanners bloqueantes do CI.
- ESP-12 AppSec: OWASP SAMM como referência de maturidade; SCA com
  ferramenta e gate nomeados no CI (Dependabot com cooldown, Socket,
  Trivy e auditoria do ecossistema), DAST ZAP com `fail_action: true` e
  `.zap/rules.tsv` só com header impossível no GitHub Pages, lockfile
  íntegro conferido na instalação do CI, assinatura de artefato pela
  atestação do workflow de release com SBOM. VEX é N/A sem advisory não
  aplicável aberto; havendo um, o VEX nasce com ele. Análise de
  alcançabilidade: CodeQL e Semgrep no código próprio; govulncheck é
  N/A sem Go. Revisão obrigatória de pull request é N/A sem time: o
  gate é o CI bloqueante com CODEOWNERS.
- ESP-14 QA: pirâmide declarada em `docs/MATRIZ-TESTES.md` (muita
  unidade, integração e adversarial no meio, E2E e visual no topo),
  flaky zero: quarentena só com dono e prazo escritos na matriz, nunca
  teste desligado em silêncio; dados de teste isolados, sintéticos e
  limpos após a rodada; teste exploratório por sessão com charter
  registrado na matriz quando a superfície de UI muda.
- ESP-11 (superfície deste repositório): sem conta, IDOR é N/A; corrida entre botão, sensor e rede contida pelo debounce e pela escrita conservadora na NVS; exfiltração contida pelo webhook só privado e pelo token em tempo constante.
- ESP-13 Privacidade/LGPD/governança de IA Aplicada: dado fica no aparelho e no navegador, nenhum dado pessoal tratado, retenção local sob controle do dono, zero telemetria de terceiros, sem IA própria nem decisão automatizada sobre pessoa, Shadow AI N/A.

## Práticas itemizadas ESP-15 a ESP-21 (baseline A129/A130, 2026-12-20)

Veredito prática a prática, aplicável onde a superfície existe e N/A
só por superfície inexistente, conferido ao vivo nesta passada.

- ESP-15 Performance: aplicado. Orçamento medido no CI e
  `lighthouserc.json` com LCP até 2,5 s, CLS até 0,1, bloqueio até
  200 ms e teto de JavaScript e CSS do resumo de recursos.
  Core Web Vitals de campo medidos no aparelho por
  `observabilidade-ui.js`, com diagnóstico de INP por Long Animation
  Frames: quadro acima de 50 ms com bloqueio e script causador.
  RAIL, CSS crítico, preload, cache e perfil antes de otimizar
  declarados em `docs/PERFORMANCE.md`; teste de carga HTTP é superfície inexistente sem serviço em rede para carregar; o orçamento medido de tamanho e tempo é a trava. HTTP/2 ou superior é o
  do GitHub Pages onde a demonstração mora, sem servidor próprio
  para declarar; índice de banco e N+1 são N/A sem banco próprio.
- ESP-16 Acessibilidade: aplicado e verificado. Skip link com âncora
  real, landmarks, rótulos e regiões vivas nomeados, foco visível,
  alvo de toque de 44 por 44 px e linguagem simples. Critérios novos
  da WCAG 2.2 conferidos um a um: foco não obscurecido (2.4.11) sem
  elemento fixo cobrindo o foco e com margem de rolagem nos alvos,
  arrastar com alternativa de toque simples (2.5.7) sem gesto de
  arrastar obrigatório, alvo mínimo (2.5.8) acima do piso interno de
  44, ajuda consistente (3.2.6) no mesmo lugar em toda tela, entrada
  redundante evitada (3.3.7) sem pedir de novo o que já foi dado e
  autenticação acessível (3.3.8) sem teste de memória onde houver
  entrada. Axe executável e teclado conferidos no CI.
- ESP-17 Código limpo: aplicado. `.editorconfig` e `.gitattributes`
  presentes, lint, formato e typecheck reais reprovando no CI,
  cache e artefato gerado fora do versionamento, conventional
  commits declarados no `CONTRIBUTING.md`, refatoração protegida por
  teste de caracterização antes de mexer no comportamento. Knip executável no CI com entradas declaradas em `knip.json`, achado removido ou justificado um a um, com sem exceção declarada.
- ESP-18 Documentação e DX: aplicado. README com o que é, por que,
  como usar e captura da interface; `CONTRIBUTING.md`,
  `CODE_OF_CONDUCT.md`, templates de issue e de pull request,
  `CHANGELOG.md` no formato Keep a Changelog e `SUPPORT.md`.
  Documentação nos quatro modos do Diátaxis declarada em
  `docs/DOCUMENTACAO.md`, exemplo executável como está escrito,
  link relativo quebrado zero conferido por ferramenta no CI e
  onboarding pelo caminho do README em minutos. Documentação
  versionada separada é N/A sem versão pública paralela: o documento
  acompanha a release.
- ESP-19 Release e supply chain: aplicado. Tag SemVer com release e
  notas por versão, SBOM anexado e atestação de proveniência do
  workflow de release. Canal estável e de prévia declarados em
  `docs/RELEASE.md`, com verificação da atestação por quem consome
  em `scripts/verificar-atestacao.sh`, identidade do assinante
  conferida e caminho offline com bundle registrado.
- ESP-20 Observabilidade: aplicado. Fronteira de erro acessível na
  interface por `observabilidade-ui.js`, sem vazar dado pessoal.
  Runbook em `docs/RUNBOOK.md` com sinais, recuperação, postmortem
  sem culpa, painel de operação e custo de observabilidade zero
  declarado. Alerta de uptime que fecha só na recuperação e alerta
  por taxa de queima do orçamento de erro em janelas múltiplas no
  runbook e em `docs/SLO.md`, com calculadora executável. Métricas
  RED em serviço e USE em recurso declaradas por superfície no
  runbook; tracing distribuído é N/A sem serviço próprio em rede e
  log estruturado vale onde há serviço, sem dado pessoal.
- ESP-21 Dados, ML e IA Aplicada: N/A justificado: sem modelo de ML ou IA e sem conjunto de dados publicado; limiares determinísticos por estrutura e contexto com validade. Veredito determinístico auditável dispensa cartão de modelo, e a avaliação humana amostral vale para mudança de regra, registrada no cartão de dados quando houver conjunto.

## ESP-09 2026-12-21 13:30 (frente E, IoT e embarcados)

Estado conferido no HEAD remoto antes desta passada e corrigido no
codigo, nao so neste documento:

| Item | Estado |
|---|---|
| Watchdog no firmware | ja existente no codigo (30 s, reset no loop) |
| LWT (Last Will) | sem MQTT: LWT N/A por superficie inexistente |
| Anti-rollback | aplicado: sequencia monotonica de versao (kFirmwareSeqEsp09) persistida em NVS no namespace esp09, downgrade recusado e upgrade aceito na logica pura firmware/src/esp09_guard.h, com teste firmware/test/test_esp09 (downgrade recusado, upgrade e mesma sequencia aceitos, sequencia persistida nunca recua) |
| Atestacao remota (RFC 9334, A159) | N/A justificado: sem comando de entrada e sem MQTT, webhook local de saida apenas |

Abertos nomeados, sem fingir bancada que nao existe:

- OTA assinado A/B: aberto. Falta particao A/B, imagem assinada com
  verificacao no aparelho e bancada para provar troca e retorno. Sem
  isso, a recusa de downgrade vale na logica e na deteccao da partida
  (sequencia persistida maior sinaliza e registra), nao na instalacao.
- Secure boot em hardware: aberto. Falta gravar efuse de secure boot
  e flash encryption em aparelho real e provar a partida recusando
  imagem nao assinada. Nenhuma evidencia de bancada ou efuse existe
  hoje neste repo.
- Atestacao com raiz de confianca em hardware: aberto onde aplicavel.
  A chave do aparelho e a medicao hoje sao de software; falta elemento
  seguro ou efuse com chave nao extraivel e verificador em producao
  liberando comando ou segredo somente apos a atestacao.
- HIL e bancada real: aberto. Os testes desta passada sao de host
  (Unity nativo no CI); nenhum aparelho fisico foi exercitado.

## Correção de rótulo em 2026-12-21 (verificação cética independente)

O veredito ESP-09 sai de PASSA para PARCIAL. Aplicados e testados em host: watchdog, LWT onde há MQTT, lógica de anti-rollback (hoje só detecção e registro na partida, sem recusar a instalação) e protocolo de atestação de software (sem verificador em produção liberando comando ou segredo). Abertos de núcleo nomeados: OTA assinado A/B com verificação no aparelho, secure boot em hardware (eFuse e flash encryption em aparelho real), raiz de atestação em hardware onde aplicável (elemento seguro ou eFuse com chave não extraível) e HIL/bancada real com aparelho físico exercitado. Dono: passadas ESP-09 dos especialistas; prazo de revisão: 2026-12-28, com o que depender de aparelho físico reavaliado e registrado nessa data. Nenhum código foi alterado nesta correção, só o rótulo honesto.

## ESP-09 resolução integral em 2026-12-21 (ordem das 15:38)

Fechado em software e provado no CI, sem prazo e sem fingir bancada:
OTA assinado A/B (tabela `otadata`/`ota_0`/`ota_1`, assinatura ECDSA
P-256 verificada no aparelho antes de escrever, anti-rollback na
instalação, troca com confirmação de saúde e retorno automático),
secure boot V2 e flash encryption configurados
(`firmware/sdkconfig.secureboot.defaults`, JTAG/download travados,
ETSI EN 303 645 5.6-4) com imagem assinada e verificada por
`espsecure` no CI, atestação N/A justificada por superfície inexistente, simulação completa de bancada em
host (partida, watchdog, OTA A/B, retorno) com as mesmas funções de
decisão do aparelho. Chaves privadas só nos secrets
`ESP09_OTA_ECDSA_KEY` e `ESP09_SECURE_BOOT_RSA_KEY`, nunca no repo.
Impossível físico nomeado com prova: gravar eFuse, elemento seguro e
bancada HIL exigem o aparelho, que não existe nesta máquina (sem
`/dev/ttyUSB*`/`/dev/ttyACM*`); o procedimento está pronto para um
comando em `docs/PROVISIONAMENTO-ESP09.md` e
`tools/provisionar_hardware.sh`, que recusa sem hardware. Veredito
ESP-09: PASSA no provado em software/CI; o físico está nomeado com
prova, não como pendência de software.

- ESP-20 Observabilidade e incidente, 2026-12-23: PASSA após `docs/RUNBOOK.md` passar a separar aparelho ESP32 e simulador, com janela de rajada, histerese e anti-rollback nomeados; versão anterior reprovada por similaridade entre repos.

## ESP-01 Produto: passada de 27/12/2026

Veredito ESP-01: PASSA nesta passada, amarrado ao HEAD base `ccedd0f06f44` relido no remoto antes da edição e ao commit filho direto desta passada, que contém este registro; o HEAD final publicado e o CI são conferidos no relatório do grupo H da passada de 27/12/2026 às 06:15. Aplicado em `docs/PRODUTO.md`, preservando tudo o que existia, as oito práticas: feature toggles com ciclo de vida, árvore de oportunidade e solução com North Star sem telemetria afirmada, Kano com 10 itens, 2 por classe nas classes obrigatória, desempenho, atrativa, indiferente e reversa, CD3 com 5 candidatos ordenados pela razão com valores estimados próprios do repo, pré-mortem com 5 causas com mitigação e dono, mapeamento de suposições em desejabilidade, viabilidade e factibilidade com teste mais barato, mapa de impacto de Gojko Adzic com ator, impacto, entregável e suposição, e teste de porta falsa com hipótese, limiar prévio, registro do resultado e retirada do artefato. Nenhum número, usuário, métrica ou amostra inventado; hipótese registrada como hipótese. Vereditos existentes das demais disciplinas preservados sem alteração.

## Anemômetro local, A200 em 31/12/2026

HEAD base a65b8c6f8a3965d853353d48ee7270a23eadd825. Correção real desta passada: o webhook enviava o token do aparelho em cabeçalho HTTP na rede local; agora assina o corpo com HMAC SHA-256 e o segredo não viaja.

1. ESP-08 N/A: sem janela desktop, só simulador web, página local do ESP32 e firmware; Electron e Tauri ausentes dos manifestos.
2. ESP-09 PASSA: inventário em docs/COMUNICACAO-SEGURA-ESP09.md segundo ETSI EN 303 645 cláusula 5.5, rotas que mudam estado só com token em tempo constante e webhook privado assinado sem parâmetro crítico legível.
3. ESP-10 PASSA: sintoma é a página local não mostrar o estado da estrutura; causa interna é banda de supervisão, baldes de pulso e registro serial, em docs/SLO.md.
4. ESP-11 N/A: token único do aparelho não é conta de pessoa; sem cadastro nem recuperação.
5. ESP-12 PASSA: padrão por linguagem em docs/CODIFICACAO-SEGURA.md para JavaScript, C++ e Python, com ESLint e formato reprovando violação. Dependência minimatch elevada para 11.0.31 por override.
6. ESP-13 N/A: vento e estrutura não são dado pessoal e o PRIVACY.md declara nenhum tratamento desse tipo; sem operador.
7. ESP-14 PASSA: MC/DC de limiaresDe em tests/a200-especialistas.test.mjs, limiar finito e faixa aceita decidindo o limiar próprio.

## ESP-15 a ESP-21 (2027-01-01)

| Disciplina | Veredito |
|---|---|
| ESP-15 performance | N/A |
| ESP-16 acessibilidade | PASSA |
| ESP-17 código limpo | PASSA |
| ESP-18 documentação e DX | PASSA |
| ESP-19 release e supply chain | PASSA |
| ESP-20 observabilidade | PASSA |
| ESP-21 dados, ML e IA | N/A |

ESP-15, N/A: página do simulador sem imagem de conteúdo na varredura; o que existe é ícone SVG, capturas de manifesto e baseline visual da regressão, nenhum candidato a srcset e sizes.

ESP-16, PASSA conferida: título único e descritivo do vento medido no ponto; limiar, histórico e estado do sensor vivem na mesma página do simulador, sem vista separada e sem endereço de ninguém no título.

ESP-17, PASSA aplicada: destino ilegível do verificar-links agora declara que vira erro de link nomeado, nunca aprovado; service worker e frame-buster já justificavam a captura no lugar, e o check-links ganhou a nota do arquivo pulado.

ESP-18, PASSA aplicada: .env.example novo separa os segredos ESP09 de assinatura, sem valor, das variáveis de QA CHROMIUM_PATH, RAJADA_CAPTURAS e RAJADA_ATUALIZAR_BASELINES; proteção de .env acrescentada ao .gitignore, que não tinha nenhuma.

ESP-19, PASSA conferida: dependency review só em pull request, fail-on-severity high, action pelo SHA completo, relida no workflow desta passada.

ESP-20, PASSA aplicada: SLO com critério de chamado do vento no ponto, aviso falhando com ação possível e estrutura exposta juntos; telemetria atrasada fica em painel.

ESP-21, N/A: limiar de rajada é regra física com histerese sobre leitura do anemômetro; nenhum treino, inferência, embedding ou biblioteca de modelo na busca, sem superfície de esquema.

# Matriz de testes: Rajada que Avisa (baseline A65)

Camadas com evidência executável ou N/A por **superfície
inexistente** com motivo. Menção não conta: cada linha nomeia a
ferramenta e o comando. Nascimento em 21/12/2026.

| Camada | Ferramenta e comando | Estado |
|---|---|---|
| Unidade JS | node:test: `npm test` (limiares por estrutura, histerese, sem leitura, bandas de supervisão, pulsos, validação, CSV, relatório, frescor) | PASSA |
| Cobertura com threshold | node:test coverage, thresholds linhas 99, branches 88, funções 99 em `npm run coverage` | PASSA |
| Unidade C++ | Unity nativo: `pio test -e native` | PASSA |
| Build embarcado | `pio run -e esp32dev` no CI e local | PASSA |
| Mutação dirigida | `node scripts/mutation-check.mjs`, break 100, 6 mutantes mortos | PASSA |
| Fuzz | 10 mil entradas hostis determinísticas em tests/fuzz.test.mjs | PASSA |
| Property-based | invariantes do fuzz: monotonicidade da severidade e soma do resumo | PASSA |
| Contrato JS x C++ | mesmos limiares e regras nos dois núcleos, testes espelhados | PASSA |
| Integração web | servidor local + gate tests/visual-regression.mjs com interação real | PASSA |
| E2E navegador | Playwright no gate de console, qualidade e visual | PASSA |
| Axe acessibilidade | axe-core nos 3 viewports, 0 critical/serious | PASSA |
| Regressão visual | baselines versionadas 1440x900, 768x1024, 390x844, screenshot olhado | PASSA |
| Console zero (A39) | tests/visual-regression.mjs escuta console e pageerror | PASSA |
| Estados da UI | carregando com aria-busy sem layout shift, vazio e erro exercitados no gate visual | PASSA |
| Performance | scripts/perf-budget.mjs com orçamento medido e ratchet | PASSA |
| Frescor de dados | scripts/frescor-dados.py e workflow agendado | PASSA |
| Lint e tipos | ESLint com innerHTML proibido, tsc --noEmit | PASSA |
| SAST | Semgrep e CodeQL security-extended (c-cpp, javascript-typescript, python) no CI | PASSA |
| SCA e SBOM | npm audit, Trivy, Socket Firewall, SBOM CycloneDX, dependency review | PASSA |
| Segredos | Gitleaks com trava A51, TruffleHog --verify e secret scanning com push protection | PASSA |
| DAST | ZAP baseline contra o Pages, gate só falha em HIGH | PASSA |
| Workflows | zizmor, actions por SHA e actions.lock cobrindo todos os workflows | PASSA |
| Teclado | scripts/teclado-check.py, skip link com âncora e foco visível | PASSA |
| Adversarial de entrada | cabo rompido, oscilação na borda do limiar, token errado, webhook público, CSV hostil, resposta sem conferência de fixação | PASSA |
| Rollback | docs/ROLLBACK.md: Pages volta ao commit anterior e firmware volta por cabo, sem dado externo para migrar | PASSA |
| Uptime | workflow horário confere Pages 200, título, script e CSP, abre issue de alerta | PASSA |
| HIL e bancada | N/A sem hardware no ambiente; bancada manual descrita em docs/ligacao.md, lógica provada em Unity | N/A superfície |
| Carga e estresse | N/A sem servidor; aparelho lê em intervalo fixo e página é estática | N/A superfície |
| Banco e migração | N/A sem banco de dados, superfície inexistente | N/A superfície |
| IA e prompt injection | N/A sem IA própria, superfície inexistente | N/A superfície |
| Mobile e desktop empacotado | N/A sem app; responsivo web provado nos 3 viewports | N/A superfície |
| Snapshot local | sincronizado com o HEAD remoto no fechamento de cada passada | PASSA |

Ratchet: cobertura do núcleo linhas 100, funções 100, branches
91,79 medidos no nascimento; threshold travado em 99/88/99 e só
sobe. Total servido medido dentro do orçamento de 120.000 bytes.
Matriz de larguras 320 a 1920 px e paisagens no gate visual, com
detector de semelhança em docs/DESCRITOR-INTERFACE.md.
Testes antecipatórios na superfície real: fuzz, property-based,
mutação, contrato entre núcleos, adversarial de entrada, DAST e
rollback documentado e exercitável.

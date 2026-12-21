# Como contribuir

1. Abra uma issue descrevendo o problema ou a melhoria, com a estrutura
   monitorado e o comportamento esperado.
2. Rode `npm ci --ignore-scripts`, `npm test`, `npm run lint` e, se
   mexer no firmware, `pio test -e native` e `pio run -e esp32dev`.
3. Mudança de regra exige teste novo; limiar de alerta exige fonte.
4. Português do Brasil nos textos, sem travessão. Nada de segredo em
   código, issue ou log.

## Mensagens de commit

Conventional Commits em português: `feat:`, `fix:`, `docs:`,
`test:`, `refactor:`, `chore:` e `perf:`, com escopo quando ajudar,
por exemplo `fix(interface): foco visível no botão principal`.
Mudança que quebra compatibilidade marca `!` e explica no corpo.
Refatoração de comportamento existente nasce protegida por teste de
caracterização que fixa o comportamento atual antes da mudança.

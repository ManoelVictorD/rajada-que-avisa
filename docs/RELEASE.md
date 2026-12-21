# Release e verificação: Rajada que Avisa

## Canais

Canal estável é a tag SemVer publicada como release no GitHub, com
notas e `sbom.spdx.json` anexado. Canal de prévia é a branch
principal com CI verde, sem promessa de estabilidade: quem precisa
de garantia usa a release. Não há canal pago nem distribuição fora
do GitHub.

## Verificar a atestação antes de usar

Quem consome o artefato confere a proveniência antes do uso, com a
identidade do repositório e do workflow assinante:

```bash
scripts/verificar-atestacao.sh sbom.spdx.json
```

O script roda `gh attestation verify` fixando dono, repositório e
workflow de release. Sem rede, a verificação offline usa o bundle
baixado junto do artefato e a raiz de confiança do Sigstore:

```bash
gh attestation verify sbom.spdx.json \
  --repo ManoelVictorD/rajada-que-avisa \
  --bundle bundle.jsonl --custom-trusted-root trusted_root.jsonl
```

Atestação que não confere é artefato recusado, sem exceção.

## Voltar atrás

Rollback é a release anterior, conforme `docs/ROLLBACK.md`, com a
demonstração conferida depois da volta.

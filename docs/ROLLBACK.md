# Rollback

Simulador: reverter o commit na branch main republica a versão
anterior pelo workflow de Pages. Aparelho: gravar o firmware anterior
por cabo com `pio run -e esp32dev -t upload` a partir da tag ou commit
anterior; a NVS mantém maior rajada e contadores entre gravações.
Nenhum dado sai do navegador ou do aparelho, então rollback não
envolve migração.

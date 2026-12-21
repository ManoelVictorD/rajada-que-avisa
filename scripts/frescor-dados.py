#!/usr/bin/env python3
"""Frescor dos dados datados: reprova quando a validade vence.

Le web/src/dados.js, extrai cada validoAte e compara com hoje (UTC).
Dado vencido nao pode continuar parecendo atual: atualize a fonte
ou retire o texto, e so entao renove a validade.
"""
import datetime
import pathlib
import re
import sys

RAIZ = pathlib.Path(__file__).resolve().parent.parent
texto = (RAIZ / "web" / "src" / "dados.js").read_text(encoding="utf-8")
validades = re.findall(r'validoAte:\s*"(\d{4}-\d{2}-\d{2})"', texto)
if not validades:
    print("FALHA: nenhum validoAte em web/src/dados.js")
    sys.exit(1)
hoje = datetime.datetime.now(datetime.timezone.utc).date()
vencidos = [v for v in validades if datetime.date.fromisoformat(v) < hoje]
for validade in validades:
    print(f"validade {validade}: {'VENCIDA' if validade in vencidos else 'vigente'} (hoje {hoje})")
if vencidos:
    print("FALHA: dado datado vencido; atualize a fonte ou retire o texto.")
    sys.exit(1)
print("frescor ok")

# Como a documentação se organiza: Rajada que Avisa

Quatro modos, sem misturar modos na mesma página, no espírito do
Diátaxis. Cada documento existente mora em um modo só.

## Tutorial: aprender fazendo

O caminho de primeira vez do `README.md`: instalar ou abrir a
demonstração e ver o resultado em minutos. Quem segue o tutorial não
precisa decidir nada no caminho.

## Guia de tarefa: fazer uma coisa

Guias curtos por tarefa em `docs/`, como operação em
`docs/RUNBOOK.md`, recuperação em `docs/ROLLBACK.md` e publicação em
`docs/RELEASE.md`. Cada guia resolve uma tarefa e para.

## Referência: consultar o fato

Contratos, dicionário de dados, matriz de testes e decisões em
`docs/`, mais `CHANGELOG.md` no formato Keep a Changelog e
`SUPPORT.md` para onde pedir ajuda. Referência descreve, não ensina.

## Explicação: entender o porquê

Produto, arquitetura, modelo de ameaças e especialistas por
disciplina em `docs/`: o raciocínio por trás das escolhas, com fonte
e data quando a regra vem de fora.

## Regras da casa

Exemplo citado precisa rodar como está escrito. Link relativo
quebrado reprova no CI pela conferência de links. Captura de tela da
interface mora no `README.md` e é refeita quando a interface muda.
Documentação acompanha a versão publicada: mudança de comportamento
sem mudança de documento é defeito.

# Produto

Dor: o alerta laranja de tempestade cobre centenas de municípios,
mas a rajada que derruba o toldo, a placa e a cobertura é a da rua,
sem aviso local. Quem usa: morador de casa com cobertura, comércio
com toldo e placa, e quem guarda equipamento em área externa.

O aparelho mede a rajada no ponto com anemômetro de pulso e cruza
com o limiar da estrutura vigiada. Estados: calmo, atenção
(preparar), recolher (recolher objetos e fechar o que abre),
crítico (sair da área, não subir em cobertura nem andaime) e sem
leitura (cabo rompido ou curto, nunca calmo). Limiares padrão por
estrutura são valores de projeto ajustáveis, declarados como tal em
toda a interface: não são norma estrutural nem garantia. Quem tem
cálculo, manual ou laudo usa o limiar crítico próprio. Registro da
resposta à rajada exige conferir a fixação depois, porque parafuso
e amarração afrouxam no tranco.

Contexto datado: alerta laranja do INMET em 675 municípios em
19/12/2026, ventos de 60 a 100 km/h e granizo (INMET, 19/12/2026),
com fonte, validade e frescor que reprova o CI ao vencer. O projeto
não substitui o alerta oficial nem a Defesa Civil.

Diferente de projetos vizinhos do mesmo autor: aqui o objeto vigiado
é a estrutura contra o vento no ponto, com limiar por tipo de
estrutura e histerese anti-oscilação, não nível de água nem dias de
água parada.

## Produto, persona e métricas (ESP-01)

Jobs-to-be-done (JTBD): Quando a tempestade chega na minha rua,
quero saber se a rajada cruzou o limiar do meu toldo, para recolher
e fechar antes do tranco que arranca a estrutura.

Métrica North Star: Alertas de recolher e crítico com resposta
registrada e fixação conferida depois da rajada.

Métrica de guarda: Aviso nunca afirma medição que não houve: sem
leitura é estado declarado, e limiar padrão nunca é vendido como
norma estrutural.

Critério de aceite: fluxo principal funciona como documentado, com
estados de erro claros, acessível por teclado com foco visível e
movimento reduzido, e regressão coberta por teste automatizado no CI.

## ESP-01 Produto: práticas vigentes (passada de 27/12/2026)

Registro de produto sem número inventado: hipótese aparece como hipótese, sem amostra, usuário ou métrica afirmada. Medição é local quando existir, sem telemetria de terceiros. As oito práticas desta passada: feature toggles com ciclo de vida, árvore de oportunidade e solução com North Star, Kano, CD3, pré-mortem, mapeamento de suposições, mapa de impacto e teste de porta falsa.

### Feature toggles com ciclo de vida

Fonte: Hodgson e Fowler, Feature Toggles. Todo toggle admitido tem tipo, dono, prazo ou condição de remoção e teste nos dois estados; experimento só liga com hipótese e métrica de guarda registradas antes.

| Toggle | Tipo | Dono | Remoção | Teste nos dois estados |
|---|---|---|---|---|
| webhook opcional só para endereço privado da rede de casa | permissão | mantenedor | remover se a página local cobrir o aviso sem webhook | webhook para endereço público recusado e privado aceito, conferidos |
| silenciar por 30 minutos pelo botão segurado | ops | mantenedor | sem remoção, é o reconhecimento do alerta revisado a cada estado novo | silencia sem apagar a maior rajada registrada |

### Árvore de oportunidade e solução (OST)

North Star (definição registrada, sem telemetria afirmada): alertas de recolher e crítico com resposta registrada e fixação conferida depois da rajada, sem leitura nunca virando vento calmo. Definição registrada sem telemetria coletada hoje; métrica como hipótese e instrumentação futura local, sem inventar dado.

Oportunidades a partir da dor real:
- alerta laranja cobre centenas de municípios e não diz a rajada da rua
- toldo e placa caem no tranco que ninguém mediu no ponto
- cabo rompido lido como vento calmo é o silêncio mais perigoso
- limiar padrão lido como norma estrutural cria confiança sem cálculo

Soluções comparadas:

| Solução | Decisão | Motivo |
|---|---|---|
| ESP32 com anemômetro de pulso, limiar por estrutura e estados de atenção a crítico | adotada | mede a rajada no ponto e avisa na ação certa |
| só o alerta oficial regional no celular | descartada | não mede a rajada da rua nem o limiar da estrutura |
| anemômetro sem supervisão de cabo | descartada | sem leitura viraria calmo, contra a invariante do produto |

Hipótese e teste de suposição com limiar antes de construir: estado nomeado pela ação, recolher e crítico, faz a pessoa agir antes do tranco. Teste: cenário do simulador com rajada cruzando o limiar do toldo; limiar hipotético de dizer a ação certa sem ler o manual. Sem amostra coletada.

### Kano (hipótese, sem amostra)

Classificação hipotética com 10 itens, 2 por classe nas classes obrigatória, desempenho, atrativa, indiferente e reversa, sem questionário aplicado e sem coeficiente inventado. Regra de decisão: obrigatória incompleta reprova lançamento; indiferente e reversa só permanecem ou são recusadas com a justificativa registrada.

| Funcionalidade | Classe Kano | Justificativa |
|---|---|---|
| sem leitura é estado declarado, nunca vento calmo | obrigatória | silêncio lido como calmo é o erro central |
| limiar padrão declarado como valor de projeto, não norma | obrigatória | norma inventada cria confiança sem cálculo |
| rajada de 3 segundos com histerese contra o limiar | desempenho | quanto mais estável o estado, menos alarme piscando |
| limiar próprio por estrutura monitorada | desempenho | toldo, placa e cobertura não caem no mesmo vento |
| registro da resposta com conferência de fixação obrigatória | atrativa | parafuso afrouxa no tranco e ninguém confere depois |
| calibração do anemômetro com supervisão do cabo | atrativa | medição errada com confiança é pior que sem leitura |
| tema visual do simulador | indiferente | não decide a rajada; justificativa registrada |
| contador decorativo de cenários | indiferente | ajuda pouco; mantido só com custo baixo |
| garantir que a estrutura aguenta até o limiar | reversa | garantia estrutural sem cálculo; recusada |
| nuvem com conta para guardar o histórico | reversa | histórico da casa sem necessidade de sair; recusada |

### CD3: custo de atraso dividido pela duração

Custo de atraso por semana em ordem de grandeza declarada como estimativa de produto, unidade relativa própria deste repo, sem dado financeiro medido. Duração até resultado utilizável em semanas, também estimada. Fila ordenada da maior para a menor razão; dependência obrigatória e item de data fixa não são substituídos pela razão. Recalcular quando escopo ou prazo mudar.

| Item candidato | Custo de atraso por semana (estimativa) | Duração até utilizável (semanas, estimativa) | CD3 |
|---|---:|---:|---:|
| guia de bancada para testar cabo rompido e curto | 12 | 2 | 6 |
| cenário novo de placa de comércio com limiar próprio | 7 | 1,5 | 4,67 |
| exportação do histórico com maior rajada por tempestade | 8,5 | 2 | 4,25 |
| lembrete local de conferir fixação depois do crítico | 6 | 2 | 3 |
| lista de materiais com alternativa por cidade, sem preço | 3,5 | 1,5 | 2,33 |

### Pré-mortem

Premissa: daqui a um ano o produto fracassou de forma espetacular e pública. Causas plausíveis específicas escritas antes da discussão, cada uma convertida em mitigação, sinal de alerta precoce ou decisão registrada, com dono da mitigação:

- Causa: cabo rompe e o aparelho cala como se estivesse calmo. Resposta: mitigação: resistor de supervisão lido no ADC e estado sem leitura com buzzer; dono: mantenedor.
- Causa: limiar padrão é usado como norma da estrutura. Resposta: mitigação: declaração de valor de projeto ajustável em toda a interface; dono: mantenedor.
- Causa: alarme pisca na borda e a pessoa silencia para sempre. Resposta: mitigação: histerese e silenciar por 30 minutos sem apagar a maior rajada; dono: mantenedor.
- Causa: página local é exposta fora de casa. Resposta: mitigação: token em tempo constante e webhook só para endereço privado; dono: mantenedor.
- Causa: contexto do INMET vence e segue citado como atual. Resposta: sinal precoce: validade declarada e frescor reprovando o CI; decisão: contexto novo com fonte e data; dono: mantenedor.

### Mapeamento de suposições

Cada crença classificada em desejabilidade, viabilidade ou factibilidade e posicionada por importância e evidência observável. O quadrante importante e sem evidência é testado primeiro pelo teste mais barato registrado; opinião sem observação conta como ausência de evidência. Decisão de perseverar, pivotar ou encerrar registrada com o resultado do teste.

| Suposição | Tipo | Importância | Evidência | Teste mais barato do quadrante importante sem evidência | Decisão registrada |
|---|---|---|---|---|---|
| morador e comércio querem a rajada da rua, não só o alerta regional | desejabilidade | alta | baixa | cenário do simulador com limiar do próprio toldo | perseverar se disser a ação; reforçar o estado se hesitar |
| estado nomeado pela ação é entendido sem manual | desejabilidade | alta | baixa | perguntar o que fazer em recolher e em crítico | perseverar; renomear o estado que confundir |
| anemômetro de pulso mede a rajada com erro aceitável | viabilidade | alta | média | calibração em bancada com supervisão do cabo | perseverar; ajustar a calibração onde desviar |
| aparelho offline sem Wi-Fi ainda protege | viabilidade | média | média | teste do núcleo nativo sem rede configurada | perseverar offline; corrigir estado que depender de rede |
| conferência de fixação depois é feita de verdade | factibilidade | média | baixa | registro de resposta de exemplo até a conferência | perseverar obrigatório; encurtar o registro se abandonar |
| simulador sem hardware convence antes de montar | desejabilidade | média | baixa | cenário pronto percorrido sem ajuda | perseverar; guiar melhor onde travar |

### Mapa de impacto

Objetivo mensurável no centro, atores que podem ajudar ou bloquear, impacto como mudança de comportamento observável, entregável ligado a impacto nomeado e suposição testável, sem entrega órfã. Fonte: Gojko Adzic, Impact Mapping. Replanejamento registrado quando o impacto for atingido ou a entrega não mover o comportamento.

Objetivo: alertas de recolher e crítico com resposta registrada e fixação conferida depois da rajada, sem leitura nunca virando vento calmo.

| Ator | Impacto (comportamento observável) | Entregável | Suposição testável |
|---|---|---|---|
| comércio com toldo e placa | recolhe e fecha antes do tranco que arranca a estrutura | cenário de placa com limiar próprio | o estado recolher é entendido como ação |
| morador com cobertura | sai da área no crítico e confere a fixação depois | lembrete local pós-crítico | a conferência entra na rotina da tempestade |
| quem monta o aparelho | testa cabo rompido e curto na bancada antes de instalar | guia de bancada de supervisão | o estado sem leitura aparece no teste |
| mantenedor | atualiza o contexto datado antes do vencimento | frescor com validade declarada | a validade visível dispara a revisão |

### Teste de porta falsa

Candidata ainda sem demanda provada: entrada para kit montado do aparelho, sem montar peça a peça. Ponto de entrada real no lugar onde a necessidade aparece, sugerindo disponibilidade sem cobrar por algo inexistente. Fonte: Testing Business Ideas, seção 2.5 Fake Door.

- Hipótese declarada antes da exposição: quem usou o simulador quer o aparelho pronto para a própria estrutura.
- Limiar de decisão definido antes da exposição: limiar definido antes da exposição: construir ou montar só se os pedidos de aviso forem a maioria dos cliques na janela registrada, com expostos, cliques e pedidos anotados antes da decisão.
- Registro do resultado e retirada do artefato: registro: hipótese, limiar e contagens anotados nesta seção ao fim da janela; sem exposição feita até 27/12/2026, nenhum número é afirmado. Clique leva a aviso honesto de que ainda não existe, sem cobrar e sem prometer norma estrutural. Retirada: a porta sai ao fim da janela, montado ou não o kit.

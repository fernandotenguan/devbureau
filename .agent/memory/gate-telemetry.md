# Gate Telemetry — DevBureau

> Registro de cada disparo do Socratic Gate para medir se ele melhora o entendimento de verdade, em vez de assumir que sim. Uma linha por disparo, preenchida pelo agente no fim da interação (ver `.agent/skills/brainstorming/SKILL.md`, seção "Telemetria do Gate"). Revisão periódica: `/benchmark` ou pedido explícito do usuário ("o gate está funcionando?").

## Como ler os dados

- **"Mudou o plano? = Sim" frequente** → o Gate está pagando o custo: as respostas do usuário alteraram a implementação.
- **"Mudou o plano? = Não" repetido para o mesmo tópico** → pergunta candidata a supressão em `question-preferences.md` (proponha ao usuário, não suprima sozinho).
- **"Suposição correta? = Não" repetido** → o agente está inferindo demais nesse tópico; mover de "assumir" para "perguntar".
- **Estado de evidência majoritariamente "Declarada"** → a telemetria está medindo o que o agente disse fazer, não o que de fato aconteceu; puxe algumas linhas antigas e reclassifique com o resultado real antes de confiar nas leituras acima.

## Estado de evidência (o que sustenta cada linha)

Uma linha registrada logo após o disparo só prova que a pergunta/suposição existiu, não que a resposta estava certa nem que o comportamento planejado de fato ocorreu. Classifique cada linha em um dos três estados, e reclassifique quando houver dado novo:

| Estado | Significa |
|---|---|
| **Declarada** | Só a resposta do usuário ou a suposição do agente foi registrada; ninguém checou depois se bateu com o resultado real. Estado inicial de toda linha nova. |
| **Confirmada** | Um resultado posterior (a mesma sessão, uma sessão seguinte, ou revisão do usuário) comprovou que a resposta/suposição estava certa. |
| **Contradita** | Um resultado posterior mostrou que a resposta/suposição estava errada — este é o sinal mais valioso da tabela: aponta exatamente onde o Gate (ou a inferência do agente) falhou. |

Não invente uma reclassificação: sem observação posterior concreta, a linha permanece **Declarada** indefinidamente. Isso espelha a disciplina de "configuração não é uso observado" — uma resposta registrada não é, por si só, prova de que funcionou.

## Formato de entrada (uma linha por disparo)

| Data | Pedido (slug curto) | Dimensões que faltavam | Perguntas (n) | Mudou o plano? | Suposição declarada correta? | Estado de evidência |
|------|--------------------|------------------------|---------------|----------------|------------------------------|----------------------|

<!-- Entradas abaixo. "Mudou o plano?": a resposta do usuário alterou escopo/abordagem vs. o que seria feito sem perguntar. "Suposição correta?": preencher só quando o Gate prosseguiu com suposição declarada em vez de perguntar; N/A caso contrário. "Estado de evidência": Declarada/Confirmada/Contradita — ver seção acima; comece em Declarada e atualize a mesma linha quando houver observação posterior, sem duplicar a linha. -->
| 2026-07-13 | permissoes-plano-aprovado | Nível de risco/autonomia aceito (irreversível: define o que roda sem supervisão) | 1 | Não (confirmou a recomendação) | N/A | Declarada |
| 2026-07-13 | site-exemplo-premium | Tema/setor, Estilo/vibes de design, Stack de tecnologia | 3 | Sim (definiu o estilo como Futuristic Cyber-HUD e o tema como IA em vez do padrão de Estúdio de Arquitetura Brutalista) | N/A | Declarada |
| 2026-08-13 | benchmark-mattpocock-upgrade | Escopo da rodada (2 gaps só vs. + upgrade vs. + itens de baixa confiança), trade-off modo de revisão (sempre 2 eixos vs. só em risco real), o que fazer com achados de fonte única (vídeo, não confirmados no repo) | 3 | Não (usuário confirmou as 3 opções recomendadas, sem alterar o escopo proposto) | N/A | Declarada |
| 2026-09-24 | benchmark-run10-adopt | Branch de trabalho, quanto crescer o P0, commit vs. push | 0 (prosseguiu com 3 suposições declaradas: branch novo, P0 mínimo, só commit local) | N/A | Pendente (usuário ainda não reagiu às suposições) | Declarada |
| 2026-09-24 | correcoes-alinhamento-4-itens | Número da versão, ordem de execução | 0 (prosseguiu com 2 suposições declaradas: 3.42.0 em vez de 3.41.1, publicar por último) | N/A | Pendente | Declarada |
| 2026-11-26 | design-engineering-pipeline | Conflito com regras atuais (substituir vs. dois modos vs. só adicionar), formato de integração (curar vs. copiar vs. referenciar), número de checkpoints | 3 | Sim (as 3 respostas definiram o escopo: reescrever 6 arquivos de regras, 1 skill + 1 workflow em vez de 19 skills, fluxo com 2 paradas) | N/A | Declarada |
| 2026-11-26 | design-test-cerne (GREEN do /design) | Nicho, direção, checkpoint ① | 0 (usuário delegou: "crie algo do zero"; brief documentado e escolha recomendada aplicada) | N/A | Pendente (usuário ainda não avaliou o resultado) | Declarada |
| 2026-12-27 | correcoes-verificacao-e-prova-ab | Tamanho da prova (16 execuções em vez de 8 a 10 tarefas), publicação | 0 (prosseguiu com 2 suposições declaradas: piloto menor, só commit local) | N/A | Pendente (usuário ainda não reagiu) | Declarada |

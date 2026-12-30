# Regras de manutenção do DevBureau

Leia antes de mudar o kit.

## Para que ele existe

Uma pessoa que não programa abre a IA que preferir, conta o que quer e recebe um projeto bem feito. O kit só acrescenta o que os agentes atuais ainda não fazem sozinhos: falar a língua dessa pessoa e orientá-la como um sênior faria (melhorar a ideia, avisar antes, explicar o que é caro desfazer), perguntar só o que é dela decidir, provar que funciona, parar antes do irreversível e lembrar do projeto entre sessões e entre ferramentas.

## Antes de acrescentar qualquer coisa

1. **O agente já faz isso bem sem o kit?** Então não entra. Na dúvida, compare a mesma tarefa com e sem a regra.
2. **Uma verificação resolve?** Prefira uma trava no `kit/hook.js` ou um teste a mais uma instrução.
3. **Já existe um lugar para isso?** Melhore o guia que existe. Dois textos sobre o mesmo assunto acabam se contradizendo.
4. **É só para alguns projetos?** Vai para `extras/`, nunca para o núcleo.

Acrescentar ao núcleo pede tirar algo de tamanho parecido, ou uma prova de que valeu a pena.

## O que não pode quebrar

- **Universal.** A fonte é uma só: `kit/AGENTS.md`, `kit/skills`, `kit/agents` e `kit/hook.js`. O instalador traduz para o formato de cada ferramenta. Nenhuma regra existe só para uma delas, e nenhum guia depende de comando, menu ou recurso de um único fabricante.
- **Só Node.** O núcleo não exige Python nem outro pacote. Um guia opcional pode exigir, desde que diga isso.
- **O que é da pessoa fica intacto.** Instalar, atualizar e remover nunca apagam nem sobrescrevem o que ela criou ou alterou.
- **A trava nunca atrapalha por defeito próprio.** Erro interno libera a ação. Bloqueio indevido é defeito grave: cada caso relatado vira um exemplo permitido em `tests/hook.test.js`.
- **Bilíngue.** Todo guia é encontrado em português e em inglês. Documento para o usuário existe nos dois idiomas.
- **Curto.** O `kit/AGENTS.md` fica abaixo de 100 linhas, porque é lido em toda conversa.

## Como mudar

1. Trabalhe em um branch. Escreva primeiro o teste que falha.
2. Rode `npm test`. Se mexeu na trava ou no instalador, instale em uma pasta de teste e confira em uma ferramenta de verdade.
3. No mesmo commit, atualize `README`, guia do usuário e notas de versão, nos dois idiomas, se a mudança aparecer para o usuário. As notas dizem o que muda para ele, sem termos técnicos.
4. Publicar no npm ou enviar para o GitHub só depois de um sim de quem mantém o projeto.

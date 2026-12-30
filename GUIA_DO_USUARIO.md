# Guia do Usuário

[English](USER_GUIDE.md) · **Português**

Este guia é para quem tem uma ideia ou um problema e não programa.

## 1. Preparar o computador (uma vez só)

1. Instale o **Node.js** em [nodejs.org](https://nodejs.org), na versão marcada como LTS.
2. Instale o **Git** em [git-scm.com](https://git-scm.com). Ele guarda o histórico do projeto e permite voltar atrás.
3. Tenha uma ferramenta de IA que trabalhe em pastas do computador: Claude Code, Codex, Antigravity, Cursor ou outra da lista no [README](README_pt-BR.md).

## 2. Instalar no projeto

1. Crie uma pasta para o projeto, ou use a que já existe.
2. Abra o terminal nessa pasta. No Windows 11: botão direito dentro dela, **Abrir no Terminal**.
3. Digite `npx devbureau init` e confirme.
4. Abra a mesma pasta na sua ferramenta de IA. No Codex, digite `/hooks` e aprove as travas do projeto.

A primeira resposta da IA começa com **DevBureau: Active**. Se não aparecer, veja a seção 7.

## 3. O que dizer

Fale como falaria com uma pessoa da sua equipe. Diga o problema e para quem é, e deixe a parte técnica com ela.

| Você quer | Escreva algo como |
|---|---|
| Criar algo novo | "Quero um sistema para controlar os agendamentos da minha clínica. Hoje uso uma planilha." |
| Entender um projeto parado | "Como está este projeto? Onde paramos?" |
| Acrescentar algo | "Preciso que o cliente receba um lembrete um dia antes." |
| Corrigir | "O total do relatório de março está errado: deveria dar 4.300." |
| Melhorar o visual | "Esse site está genérico. Quero que pareça de um estúdio premiado." |
| Ter certeza | "Confere se isso funciona mesmo." |
| Saber dos riscos | "É seguro para guardar dados de pacientes?" |
| Publicar | "Coloca no ar." |
| Confiar no resultado | "Como eu sei que isso está certo? Me mostra uma prova." |
| Aprender junto | "Quero aprender, explica um pouco mais." |
| Vender | "Quero vender este sistema. O que preciso resolver antes?" |
| Parar de repetir | "Toda segunda eu peço isso. Salva esse processo." |

Um exemplo do resultado esperado, uma foto da planilha ou um site de que você gosta valem mais que uma descrição longa.

## 4. O que esperar

- **Sugestões para a sua ideia.** Até três, com o ganho e o custo de cada uma. Nada é construído sem o seu sim.
- **Aviso antes do problema** e explicação das escolhas difíceis de desfazer. A decisão continua sua.
- **Poucas perguntas, todas de negócio.** Cada uma vem com uma sugestão. "Pode decidir" é uma resposta válida.
- **Entregas pequenas que funcionam.** Você vê algo abrindo cedo e corrige o rumo antes de ficar caro.
- **Entregas que dá para entender:** o que ficou pronto, algo para ver, como testar, o que não foi conferido e o próximo passo.
- **Uma pausa antes do que não tem volta.** Publicar, gastar, apagar e enviar mensagens esperam o seu sim. Leia com calma: é a hora de perguntar "e se der errado?".

## 5. O arquivo que lembra de tudo

O **`PROJECT.md`**, na pasta do projeto, guarda em linguagem simples o objetivo, as decisões, o que já funciona e o próximo passo. É por causa dele que você pode fechar tudo, voltar daqui a um mês ou trocar de ferramenta e continuar. Leia quando quiser e peça para corrigir o que estiver errado.

## 6. O que fica protegido

O kit vigia algumas situações sozinho: senhas indo parar no código, testes apagados para esconder um erro, verificações puladas e trabalho encerrado sem conferir. A força dessa proteção [varia conforme a ferramenta](README_pt-BR.md#travas-por-ferramenta).

Continua com você:

- **Cópias de segurança.** Peça: "configura um backup e testa se dá para restaurar".
- **Parecer jurídico.** O kit organiza os passos e as perguntas para vender ou registrar, mas quem decide é um advogado.
- **Senhas e pagamentos.** Digite você mesmo, no site do serviço, nunca na conversa.
- **Contas em seu nome.** Hospedagem, domínio e banco de dados devem ser criados com o seu e-mail.

## 7. Problemas comuns

**A IA não mostrou "DevBureau: Active".** Confira se ela abriu a pasta certa, comece uma conversa nova e rode `npx devbureau doctor`, que diz o que falta.

**Ela fica tentando a mesma coisa.** Escreva: "para, me explica o que já tentou e me dá opções".

**Ela está usando termos que não entendo.** Escreva: "explica como se eu fosse o dono do negócio".

**Uma trava impediu algo que eu quero mesmo fazer.** Peça que ela explique o risco. Se ainda quiser, faça você a ação no terminal; as travas valem só para a IA (a de senhas também vale para o commit).

**Gostei do kit, mas quero tirar.** `npx devbureau uninstall`. O seu projeto fica como está.

## 8. Atualizar e ampliar

`npx devbureau@latest update` traz a versão nova e preserva o que você alterou. Para assuntos específicos existem guias opcionais: veja com `npx devbureau list` e instale com `npx devbureau add <nome>`. Se não souber de qual precisa, provavelmente não precisa de nenhum.

## 9. Perguntas frequentes

**Quanto custa?** O kit é gratuito. Você paga a sua ferramenta de IA e, se publicar, a hospedagem; a IA informa o custo antes.

**O kit deixa a IA mais inteligente?** Não. Ele deixa o trabalho mais cuidadoso e mais fácil de acompanhar. Em tarefas pequenas a diferença é pouca, e as conferências consomem um pouco mais de tempo e de uso.

**Posso usar mais de uma IA no mesmo projeto?** Sim. As regras e o `PROJECT.md` são os mesmos para todas.

**Serve para um projeto que já existe?** Sim. Instale na pasta dele e comece com "como está este projeto?".

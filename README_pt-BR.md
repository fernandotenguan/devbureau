# DevBureau

[English](README.md) · **Português**

> Você conta o que quer, a IA constrói, e o DevBureau cuida para que o resultado seja confiável.
> Feito para quem não programa. Funciona no Claude Code, Codex, Antigravity, Cursor, GitHub Copilot, Windsurf, Cline, Roo Code, Zed e OpenCode.

📚 **Primeira vez? Comece pelo [Guia do Usuário](GUIA_DO_USUARIO.md).**

## Instalar

Você precisa do [Node.js](https://nodejs.org) 18 ou mais novo e, de preferência, do [Git](https://git-scm.com). Na pasta do projeto, vazia ou já existente:

```bash
npx devbureau init
```

Abra a pasta na sua ferramenta de IA e escreva o que você quer, com as suas palavras:

```text
quero um sistema para a agenda da minha clínica
o relatório de vendas está mostrando o valor errado
deixa esse site com cara de estúdio profissional
coloca no ar
```

Não há comandos para decorar.

## O que ele acrescenta à sua IA

Os modelos atuais já programam bem. O que costuma faltar, quando quem pede não programa, é o que está em volta do código:

| Sem o kit, é comum | Com o kit, a orientação é |
|---|---|
| Perguntas técnicas que você não sabe responder | Só perguntas de negócio, no máximo três por vez, cada uma com uma recomendação |
| "Pronto!" sem ter testado | Usar o que foi feito como você usaria e contar o que viu, inclusive o que não deu para conferir |
| Começar do zero a cada conversa ou ferramenta | Um `PROJECT.md` com objetivo, decisões, funcionalidades e próximo passo, lido por qualquer IA |
| Ações sem volta feitas no impulso | Explicar em uma frase o que pode dar errado e esperar o seu sim |
| Quem fez aprova o próprio trabalho | Um revisor separado, que não pode editar, nas mudanças grandes ou delicadas |

## O que é instalado

- **`AGENTS.md`**: as regras de trabalho, em menos de 100 linhas. É o formato que quase todas as ferramentas leem; para as que têm um arquivo próprio, o instalador cria um apontamento.
- **Dez guias**, abertos só quando a situação pede: começar um projeto, entender um existente, construir, conferir, revisar, corrigir, design, segurança, publicar e transformar uma rotina em algo reutilizável.
- **Quatro revisores independentes**: do pedido e do código, de segurança, de uso real e de design.
- **Travas automáticas**, que não dependem de a IA lembrar da regra.

### Travas por ferramenta

| | Claude Code | Codex | Antigravity | Demais |
|---|---|---|---|---|
| Senha ou chave gravada no código | bloqueia | bloqueia | bloqueia | barra no commit do Git |
| Apagar, desligar ou esvaziar um teste | bloqueia | bloqueia | bloqueia | regra escrita |
| Pular as verificações do projeto | bloqueia | bloqueia | bloqueia | regra escrita |
| Apagar banco, histórico ou pastas inteiras | pergunta antes | regra escrita | pergunta antes | regra escrita |
| Encerrar sem conferir o código alterado | chama de volta | chama de volta | chama de volta | regra escrita |

As travas reconhecem os casos comuns; não substituem backup nem a sua atenção ao aprovar algo. No Codex, aprove-as uma vez com `/hooks`.

## Guias opcionais

O kit funciona sozinho. Para assuntos específicos (conteúdo e redes sociais, jogos e aplicativos, design avançado, SEO, equipes com etapas de aprovação e outros), instale só o que usar:

```bash
npx devbureau list
npx devbureau add content
npx devbureau remove content
```

Alguns guias opcionais usam Python ou a chave de um serviço externo, e dizem isso.

## Manter

```bash
npx devbureau@latest update             # atualiza e preserva o que você alterou
npx devbureau@latest update --dry-run   # só mostra o que mudaria
npx devbureau doctor                    # confere se está tudo funcionando
npx devbureau uninstall                 # remove o kit e deixa o seu trabalho
```

**Vem da versão 3?** O mesmo `update` faz a passagem: tira os arquivos antigos que você não mexeu e mantém os que você criou ou alterou. Os comandos com barra, como `/ade` e `/design`, deixaram de existir; peça a mesma coisa em uma frase.

O que mudou em cada versão está nas [novidades](RELEASE_NOTES_pt-BR.md).

## Contribuir

`npm test` roda todas as verificações. As regras para mudar o kit estão em [KIT_MASTER_RULES.md](KIT_MASTER_RULES.md). Licença [MIT](LICENSE); o guia de design adapta ideias de [emilkowalski/skills](https://github.com/emilkowalski/skills), também MIT.

Se o kit ajudou você, veja [como apoiar](DONATE.md).

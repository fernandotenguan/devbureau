# Novidades do DevBureau

[English](RELEASE_NOTES.md) · **Português**

O que muda para você a cada versão, em linguagem simples. O `npx devbureau update` mostra estas notas desde a versão que você tinha instalada.

---

### [4.1.0] - 2026-12-30
Versão 4.1.0: o agente passa a orientar você como um mentor.
- **A IA vira mentora:** sugere melhorias para a sua ideia, avisa antes de um pedido virar problema, explica as escolhas caras de desfazer e mostra em que etapa vocês estão.
- **Entregas fáceis de entender:** o que ficou pronto, algo para ver, como testar, o que não foi conferido e o próximo passo.
- **Prova que você consegue ler:** quando não dá para julgar olhando, a IA monta uma página em verde e vermelho e estraga uma cópia de propósito para mostrar que o erro é pego.
- **Vender com cuidado:** um guia novo organiza de quem é o projeto, o que veio de terceiros, registro, marca, patente e contrato. Ele prepara a conversa com o advogado, não a substitui.

### [4.0.0] - 2026-12-28
Versão 4.0.0: o kit foi refeito para ser pequeno e igual em todas as ferramentas.
- **Fale normalmente:** não há mais comandos com barra nem especialistas para chamar pelo nome. Diga o que quer e o guia certo é usado. No lugar de `/ade`, por exemplo, escreva "implemente o lembrete por e-mail".
- **Muito mais leve:** as regras lidas em toda conversa caíram de cerca de 44 mil para menos de 10 mil caracteres. Os guias só são abertos quando fazem falta.
- **As mesmas regras em qualquer IA:** Claude Code, Codex, Antigravity e as demais usam a mesma fonte, cada uma no formato que lê de forma nativa. Dá para trocar de ferramenta no meio do projeto.
- **Um arquivo que lembra do projeto:** o `PROJECT.md` guarda objetivo, decisões, o que funciona e o próximo passo, em linguagem simples.
- **"Pronto" exige prova:** se a IA mexer no código e tentar encerrar sem conferir, é chamada de volta uma vez. Vale no Claude Code, no Codex e no Antigravity.
- **Quem constrói não aprova:** mudanças grandes ou delicadas passam por um revisor separado, que não pode editar.
- **Pergunta antes do que não tem volta:** apagar banco de dados, histórico ou pastas inteiras pede a sua confirmação no Claude Code e no Antigravity.
- **Não precisa mais de Python:** só do Node.js. O conteúdo especializado virou opcional: `npx devbureau list`.
- **Atualizar é seguro:** o `update` tira os arquivos antigos que você não mexeu e mantém tudo o que você criou ou alterou.

### [3.43.0] - 2026-11-26
- **Novo comando `/design` para sites sem cara de IA:** cria um site ou eleva um existente seguindo um processo de estúdio. Antes de qualquer código, mostra uma direção visual pensada para o seu nicho (conceito, paleta, fontes, sites reais de referência e a lista exata do que vai se mover) com uma opção recomendada e duas alternativas. No fim, mostra prints e uma avaliação nos quatro critérios que os jurados do Awwwards usam. São só duas paradas para a sua aprovação.
- **Movimento com propósito, não movimento em tudo:** o kit deixou de exigir animação em todas as seções e efeitos pesados em todo site. Cada animação precisa se justificar (quantas vezes a pessoa vê e para que serve), e o orçamento vai para um ou dois momentos que o visitante lembra. Rolagem suave, 3D e transições de página só entram quando o conceito pede, então os sites também ficam mais leves e rápidos.
- **Direção por nicho:** um escritório de advocacia, um restaurante e um estúdio de games agora recebem composições, tipografia e personalidade de movimento diferentes, com a lista de clichês de cada nicho para evitar.
- **Testado com conteúdo real:** antes da entrega, o design é conferido com nomes longos, rótulos traduzidos, listas vazias e números enormes, que é o que costuma quebrar um layout quando clientes de verdade usam.
- **Ambição, não só contenção:** o primeiro teste do `/design` saiu limpo, mas comum. Agora toda direção precisa de uma ideia que organize a página inteira (não só paleta e fonte), traz sempre uma alternativa ousada, o agente estuda três sites premiados de verdade antes de decidir e compara o resultado com eles em duas ou três rodadas de crítica. Você escolhe entre versões visuais do topo da página, não só por descrição.
- **Imagens geradas com o Gemini:** o gerador de imagens do kit agora fala direto com o Gemini (basta uma chave do Google AI Studio no `.env`), e o `/design` usa imagens geradas a partir da direção aprovada quando o cliente não tem fotos. O `.env` passou a ser ignorado pelo git, para a chave nunca ir parar num commit.
- **Imagens pelo Flow ou pelo app do Gemini, sem chave:** quem tem o plano Google AI Pro pode gerar as fotos à mão. O kit escreve as instruções de cada imagem num arquivo, você cola no Flow e salva com o nome indicado, e o site mostra um espaço reservado bem desenhado até a foto chegar.
- **`/design` funciona em qualquer projeto:** as regras principais, que todo projeto carrega, agora mandam pedidos de site e landing page para o `/design`, e a instalação protege o `.env` do projeto para nenhuma chave ir parar no git.
- **Correção importante: arquivo esvaziado ao editar:** em projetos sem formatador instalado, a arrumação automática depois de cada edição podia deixar um arquivo JavaScript vazio. Agora ela só usa ferramentas que o projeto já tem, nunca baixa nada no meio da edição, e devolve o conteúdo original se algo der errado.
- **O kit aprende o seu gosto:** correções de design que você faz viram regras no `DESIGN.md` do projeto, com o motivo, para a próxima sessão não repetir o erro. Nada é gravado sem a sua aprovação.

### [3.42.0] - 2026-09-24
- **Proteções no Mac e no Linux:** as verificações automáticas agora funcionam nos três sistemas. No Mac, antes, elas ficavam desligadas sem nenhum aviso. A instalação também passou a funcionar no Windows com a instalação padrão do Python.
- **Guia do usuário renovado:** instalação atualizada, uma seção sobre o que o kit protege sozinho e outra sobre como atualizar ou remover. O guia agora vem junto no pacote e está linkado no topo do README.
- **Revisões de código mais rigorosas:** cada problema apontado vem com o cenário concreto em que ele falha. Se não houver cenário, vira pergunta, não alarme.
- **O agente não desfaz o que não é dele:** mudanças e arquivos que você (ou outra sessão) está fazendo nunca são revertidos ou apagados. Depois de instalar dependências, ele confere se algo mudou sem querer.
- **Menos alarme falso em segurança:** as revisões ignoram casos comprovadamente inofensivos, mas continuam cobrando o que importa para quem vende SaaS, como limite de tentativas em login e pagamento.
- **Sites menos parecidos entre si:** quando você não define estilo, cores ou layout, o especialista de design sorteia entre opções curadas em vez de repetir sempre a mesma escolha. Textos que você entrega entram exatamente como você escreveu.
- **Pacote mais limpo:** arquivos internos de manutenção do kit deixaram de ir junto na instalação. Se a sua versão anterior os trouxe para o projeto, esta atualização os remove, desde que você não os tenha alterado.

### [3.41.0] - 2026-09-10
- **Novas travas automáticas:** o kit bloqueia o agente se ele tentar gravar uma senha ou chave de acesso num arquivo, apagar ou desativar um teste para ele "passar", ou editar direto a versão principal de um projeto compartilhado.
- **Regras não se perdem em conversas longas:** quando a ferramenta resume o histórico, o kit reinsere as regras essenciais.
- **Becos sem saída ficam registrados:** uma abordagem que falhou é anotada para não ser tentada de novo na semana seguinte.
- **Correções importantes:** a sincronização automática no início de cada sessão voltou a funcionar, e a checagem de segurança passou a barrar de verdade os problemas críticos, que antes eram só relatados.

### [3.40.1] - 2026-08-17
- **Memória própria por projeto:** cada projeto novo começa com a memória vazia. Antes, ele herdava as anotações internas do próprio kit.

### [3.40.0] - 2026-08-17
- **Busca na memória por assunto:** o agente encontra lições e erros já registrados antes de repeti-los.
- **Avisos de qualidade:** código alterado sem teste correspondente e documentação que aponta para arquivos que não existem mais passam a ser sinalizados.
- **Risco medido, não adivinhado:** antes de uma mudança sensível, o kit mede quantas partes do projeto dependem daquele arquivo.
- **Dados brasileiros protegidos:** a checagem de dados pessoais reconhece CNPJ, RG e CEP, além de CPF e telefone.

### [3.39.0] - 2026-08-13
- **Planos que evitam retrabalho:** tarefas são divididas por funcionalidade completa e testável, nunca "todo o banco primeiro, depois toda a tela".
- **Dois olhares nas mudanças de risco:** uma revisão confere se o que foi feito bate com o pedido, e outra, independente, confere a qualidade do código.
- **Veja antes de atualizar:** `npx devbureau update --dry-run` mostra o que mudaria, sem alterar nada.

### [3.38.0] - 2026-08-11
- **Respostas mais diretas:** perguntas simples e correções pequenas são atendidas na hora, sem rodada de perguntas.
- **Regras mais enxutas:** o conjunto carregado em toda conversa ficou menor, o que reduz custo sem afrouxar as travas de segurança.

### [3.36.1] - 2026-08-09
- **Segunda opinião em planos de risco:** um revisor independente lê o plano antes da execução.
- **Mapa de impacto:** o kit mostra quais arquivos seriam afetados por uma mudança.

### [3.36.0] - 2026-07-13
- **Plano aprovado roda sem interrupções:** depois que você aprova, o agente executa sem pedir permissão a cada passo, mas continua perguntando antes de publicar ou apagar qualquer coisa.
- **Design com especialista obrigatório:** o agente não mexe no visual sem ler antes as regras do especialista de design.
- **Efeitos de passar o mouse:** nova coleção de efeitos para botões, cartões e links.

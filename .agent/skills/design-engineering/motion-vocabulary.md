# Motion Vocabulary — Name the Effect

> Adapted from emilkowalski/skills `animation-vocabulary` (MIT). Reverse lookup: turn a vague description ("aquele efeito que...") into the exact term, so the brief, the prompt and the code agree. Give the term, one line on what it is, and where it fits the motion budget.

| Term | What it is | Common PT-BR description |
| --- | --- | --- |
| **Fade in/out** | Opacity change on enter/exit | "aparece suave", "some devagar" |
| **Slide in** | Enters from off-screen along an edge | "entra deslizando" |
| **Scale in / Pop in** | Grows into place; pop adds slight overshoot | "cresce", "dá um pulinho" |
| **Reveal (mask/clip)** | Content uncovered by a clip-path or mask | "a imagem vai se revelando", "cortina" |
| **Line / word reveal** | Headline lines rise from behind a mask, one after another | "o título sobe linha por linha" |
| **Stagger** | Items animate one after another with small delays | "um depois do outro", "em cascata" |
| **Orchestration / choreography** | Several motions timed as one gesture | "tudo sincronizado" |
| **Crossfade** | One state fades out while another fades in, same spot | "troca suave" |
| **Morph** | One shape turns into another (Dynamic Island) | "o botão vira outra coisa" |
| **Shared element transition** | An element travels from one place/page into another (thumbnail → detail) | "a foto expande e vira a página" |
| **Layout animation** | Size/position changes animate instead of snapping | "os outros se reorganizam suave" |
| **Accordion / collapse** | Section expands/collapses its height | "abre e fecha" |
| **Direction-aware transition** | Forward slides one way, back the other | "volta pro lado certo" |
| **Scroll reveal** | Elements animate in as they enter the viewport | "aparece quando rola a página" |
| **Scroll-driven / scrubbed animation** | Progress tied directly to scroll position | "anima conforme eu rolo" |
| **Pinning (sticky scroll section)** | A section stays fixed while its content animates through the scroll | "a seção trava e a animação acontece" |
| **Parallax** | Layers move at different speeds while scrolling | "fundo mais lento que a frente" |
| **Smooth scroll (inertia)** | Scroll with eased inertia (Lenis/ScrollSmoother) | "rolagem amanteigada" |
| **Page / view transition** | Animated navigation between pages (View Transitions API, Swup) | "troca de página sem piscar" |
| **Press feedback** | Subtle scale-down on press | "o botão afunda" |
| **Magnetic button** | Element drifts toward the cursor near it | "o botão puxa o mouse" |
| **Custom cursor / cursor follower** | Cursor replaced or trailed by a shape | "bolinha que segue o mouse" |
| **Hold to confirm** | Fill progresses while the user holds | "segura pra confirmar" |
| **Swipe to dismiss / rubber-banding** | Drag away to close / resistance past an edge | "arrasta pra fechar", "elástico" |
| **Spring / bounce / damping** | Physics-based motion; bounce = overshoot; damping = how fast it settles | "mola", "quica" |
| **Ease-out / ease-in-out / linear** | Fast→slow (UI default) / slow-fast-slow (moving on screen) / constant (marquee) | "começa rápido e freia" |
| **Marquee** | Continuously scrolling strip (logos, words) | "faixa correndo" |
| **Text scramble / typewriter** | Characters shuffle or type into the final text | "letras embaralhando", "digitando" |
| **Number ticker** | Digits roll to a new value (only on real change) | "número contando" |
| **Line drawing (SVG)** | A path draws itself in | "o traço se desenha" |
| **Grain / noise overlay** | Static film-grain texture over flat color | "textura granulada" |
| **Skeleton / shimmer** | Placeholder with a moving sheen while loading | "carregando com brilho" |
| **Tabular numbers** | Fixed-width digits, no jitter | "números não pulam" |

Principles behind the words: purposeful animation · frequency of use (the more seen, the shorter and subtler) · spatial consistency · perceived performance · reduced motion. Anticipation, follow-through and squash & stretch are character-animation tools: rare in UI, occasionally right for a playful brand's signature moment.

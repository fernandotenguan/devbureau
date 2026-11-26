---
name: premium-tech-stack
description: Use quando a direção aprovada pedir animação ligada ao scroll, GSAP, Three.js/WebGL, scroll suave, transições de página ou vídeo de fundo, ou quando o pedido citar "animações premium", "scroll suave", "transições de página", "5 pilares", "GSAP", "smooth scroll", "page transitions" — guia de implementação dos 5 Pilares, escolhidos por justificativa.
version: 2.0.0
---

# Premium Tech Stack — Os 5 Pilares Premium

> **Os 5 Pilares são ferramentas, não obrigações.** Cada pilar entra no projeto só quando o Direction Brief (`/design`, estágio 2) justifica para que ele serve naquele conceito. Um site premiado é feito de composição forte + um ou dois momentos-assinatura; empilhar as cinco tecnologias sem motivo deixa o site pesado e com cara de template. O critério de decisão de cada animação vem da skill `design-engineering`.

## Quando usar cada pilar

| Pilar | Use quando | Não use quando |
|---|---|---|
| GSAP + ScrollTrigger | Há storytelling por scroll (seção fixada, timeline narrativa, SplitText em título-assinatura) | O efeito é um hover, fade ou entrada simples (CSS resolve) |
| Smooth scroll (Lenis/ScrollSmoother) | Portfólio/experiência imersiva cuja narrativa depende de scroll contínuo | Sites de conteúdo, utilidade, finanças, jurídico, e-commerce de catálogo; sempre desligado com `prefers-reduced-motion` |
| Transições de página | Site multi-página em que a continuidade entre páginas faz parte do conceito | SPA que já não pisca; páginas visitadas muitas vezes por sessão |
| Vídeo otimizado | O produto ou lugar só se entende em movimento | Vídeo decorativo de banco de imagens |
| Three.js / WebGL | 3D é a ideia central (produto que precisa ser girado, experiência imersiva) | 3D como enfeite de fundo do hero |

---

## Referências Internas

| Arquivo | Prioridade | Conteúdo |
|---------|-----------|----------|
| [animation-patterns.md](animation-patterns.md) | 🔴 Obrigatório | Código de implementação GSAP, Swup, Three.js |

---

## Os 5 Pilares (implementação, quando escolhidos)

### Pilar 1: GSAP (GreenSock Animation Platform)

**Use para:** timelines sequenciais e animações ligadas ao scroll aprovadas no plano de movimento.

| Plugin | Uso | Quando |
|--------|-----|-------------|
| **ScrollTrigger** | Animações ligadas ao scroll | Quando há momento narrativo por scroll |
| **SplitText** | Texto por linha/palavra/letra | Título-assinatura (não em todo título) |
| **Flip** | Transições de estado (layout shift) | Quando há mudança de layout |
| **MotionPath** | Animação ao longo de um caminho | Quando necessário |

**Regras:**
- ❌ **Nunca** use animações CSS puras se houver complexidade de timeline
- ✅ **Sempre** use `gsap.context()` para limpeza de memória em frameworks React/Next
- ✅ **Sempre** estruture animações em timelines, não em chamadas soltas
- ✅ Use `scrub` só quando a animação deve acompanhar o scroll (storytelling); revelações pontuais usam `once: true` / `toggleActions`

**Alternativa para animação de componente (React/Next.js): Motion**

Para animações locais ao componente — entrada/saída de modais, listas reordenáveis, `layout` shifts, gestures de drag — prefira `Motion` (motion.dev, ex-Framer Motion, MIT, import `motion/react`) em vez de GSAP. GSAP é a escolha para ScrollTrigger e timelines de storytelling por seção; Motion é mais leve e declarativo para o que é local ao componente.

| Caso de uso | Ferramenta |
|---|---|
| Scroll-driven timeline, storytelling por seção | GSAP + ScrollTrigger |
| Entrada/saída de modal, `AnimatePresence`, layout shift de lista/grid | Motion (`motion/react`) |
| SplitText letra a letra | GSAP SplitText |
| Drag/gesture de componente | Motion |

**Regra:** escolha uma ferramenta por caso de uso — não empilhe as duas libs para o mesmo efeito.

---

### Pilar 2: ScrollSmoother / Lenis

**Use para:** narrativas imersivas que dependem de scroll contínuo (ver tabela "Quando usar cada pilar"). O scroll nativo é o padrão.

| Opção | Quando usar |
|-------|-------------|
| **ScrollSmoother (GSAP)** | Projetos com GSAP pesado — integração nativa com ScrollTrigger |
| **Lenis** | Projetos que querem scroll suave sem dependência do GSAP |

**Regras:**
- ✅ O scroll NÃO pode travar ou pular em nenhum dispositivo
- ❌ **Nunca** altere a velocidade do scroll em sites de conteúdo ou utilidade (sequestro de scroll prejudica leitura e acessibilidade)
- ✅ **Sempre** desligue com `prefers-reduced-motion: reduce` e considere desligar em touch
- ✅ **Sempre** teste em mobile — scroll suave não pode consumir performance

---

### Pilar 3: SWUP (ou Barba.js)

**Use para:** sites multi-página em que a continuidade entre páginas faz parte do conceito. Prefira a View Transitions API nativa antes de adicionar uma biblioteca.

| Opção | Quando usar |
|-------|-------------|
| **Swup** | Projetos multi-página com HTML/JS puro ou frameworks leves |
| **Barba.js** | Alternativa para projetos que precisam de transições mais customizadas |
| **View Transitions API** | Projetos modernos que podem usar a API nativa do browser |

**Regras:**
- ✅ A navegação entre páginas, quando animada, é curta (≤ 500ms) e não bloqueia o clique seguinte
- ❌ **Nunca** permita o "piscar" branco de recarregamento
- ✅ **Sempre** mantenha elementos persistentes (nav, cursor, áudio) entre páginas
- ✅ **Sempre** use overlays ou crossfades para transições

**Padrões de transição premium:**
- Fade crossfade (mais simples)
- Wipe horizontal/vertical
- Scale + fade
- Slide direcional (esquerda→direita baseado na navegação)
- Mudança de cor de background sincronizada

---

### Pilar 4: Vídeo Otimizado (Truque do Poster 30KB)

**Use para:** vídeo de fundo quando o produto ou lugar só se entende em movimento; aí a otimização abaixo é obrigatória.

**Técnica:** Exiba primeiro o frame inicial do vídeo como imagem estática otimizada para SEO e LCP (Largest Contentful Paint). O vídeo carrega dinamicamente por trás e substitui a imagem quando estiver pronto.

**Regras:**
- ✅ **Sempre** tenha uma imagem poster otimizada (<30KB, WebP)
- ✅ **Sempre** use `loading="lazy"` e `preload="none"` no vídeo
- ✅ **Sempre** otimize o vídeo: codec H.265/VP9, resolução max 1080p, bitrate controlado
- ❌ **Nunca** inicie autoplay de vídeo sem a imagem poster visível primeiro
- ✅ Considere usar `<picture>` com fallback para mobile (imagem estática em telas <768px)

**Implementação conceitual:**
```html
<!-- Imagem poster (carrega primeiro, boa para SEO/LCP) -->
<div class="hero-video-wrapper">
  <img src="poster.webp" alt="Hero" class="hero-poster" />
  <video autoplay muted loop playsinline preload="none" class="hero-video">
    <source src="hero.mp4" type="video/mp4" />
  </video>
</div>
```

```css
.hero-video-wrapper { position: relative; overflow: hidden; }
.hero-poster { width: 100%; height: 100vh; object-fit: cover; }
.hero-video {
  position: absolute; top: 0; left: 0;
  width: 100%; height: 100%; object-fit: cover;
  opacity: 0; transition: opacity 0.5s ease;
}
.hero-video.loaded { opacity: 1; }
```

```javascript
const video = document.querySelector('.hero-video');
video.addEventListener('canplaythrough', () => {
  video.classList.add('loaded');
});
```

---

### Pilar 5: Three.js / WebGL

**Use para:** quando 3D é a ideia central do conceito (produto que precisa ser girado, experiência imersiva), nunca como enfeite de fundo.

| Opção | Quando usar |
|-------|-------------|
| **Three.js puro** | Controle total, projetos vanilla JS |
| **React Three Fiber** | Projetos React/Next.js |
| **Spline** | Prototipagem rápida, designs 3D sem código pesado |

**Níveis de complexidade:**

| Nível | Exemplo | Quando usar |
|-------|---------|-------------|
| **Básico** | Partículas que reagem ao mouse | Hero backgrounds |
| **Médio** | Objeto 3D rotacionando com scroll | Product showcase |
| **Avançado** | Cena navegável com câmera fly-through | Experiências imersivas |

**Regras:**
- ✅ **Sempre** otimize o renderer: `antialias: true`, pixel ratio limitado a 2
- ✅ **Sempre** implemente fallback para mobile (imagem estática ou animação simplificada)
- ✅ **Sempre** use `requestAnimationFrame` controlado (pausar quando não visível)
- ❌ **Nunca** carregue modelos 3D pesados sem lazy loading
- ✅ Considere `IntersectionObserver` para iniciar cenas 3D apenas quando visíveis

---

## Regras Globais de Código

### Modularização Obrigatória

```javascript
// ✅ CORRETO: animações isoladas em contexto GSAP
useEffect(() => {
  const ctx = gsap.context(() => {
    // todas as animações dentro do contexto
    gsap.from(".hero-title", { y: 100, opacity: 0, duration: 1 });
    gsap.from(".hero-subtitle", { y: 50, opacity: 0, delay: 0.3 });
  }, containerRef); // scope ao container

  return () => ctx.revert(); // cleanup ao desmontar
}, []);

// ❌ ERRADO: animações soltas sem contexto
gsap.from(".hero-title", { y: 100, opacity: 0 });
```

### Performance First

| Regra | Detalhe |
|-------|---------|
| Limitar animações pesadas | Apenas em seções específicas, não em toda a página |
| Reduzir efeitos em mobile | `matchMedia` ou `gsap.matchMedia()` para desativar 3D |
| Timelines bem estruturadas | Evitar múltiplas animações soltas — usar timeline |
| Lazy loading de assets 3D | Modelos GLTF/GLB sob demanda, não no carregamento |

### Coerência Visual

| Aspecto | Regra |
|---------|-------|
| **Easing** | Consistente em todo o site — escolha UM estilo de easing |
| **Duração** | UI ≤ 300ms; entradas de hero e reveals narrativos 500-900ms, vistos uma vez por visita |
| **Direção** | Manter consistência (se texto entra da esquerda, manter) |
| **Narrativa** | Animação REFORÇA a narrativa, nunca é decorativa |

---

## Boas Práticas de Sites Premiados

1. **Foco primeiro na animação "pura"**, depois conecte ao scroll
2. **Micro-interactions precisas e com propósito**: feedback de press em tudo que é clicável, hover expressivo só nos CTAs principais, cursor customizado só quando o conceito pede
3. **Transições de página como extensão da identidade**: cor, direção, velocidade
4. **Scroll effects vinculados ao storytelling**: cada seção conta parte da história
5. **Performance em mobile**: reduzir complexidade 3D, manter scroll suave
6. **Consistência de ritmo**: mesma linguagem de motion do começo ao fim

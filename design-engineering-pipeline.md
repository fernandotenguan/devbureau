# Design Engineering Pipeline (emilkowalski/skills → DevBureau)

## Goal
Give DevBureau a structured, niche-driven design pipeline that produces professional, non-generic sites: a curated `design-engineering` skill (motion discipline, interaction craft, stress testing, taste memory), adapted from emilkowalski/skills (MIT) in DevBureau's own vocabulary, plus a `/design` workflow that chains direction → foundation → build → hardening → review with two user checkpoints. Replace the kit's conflicting mandates ("static = failure", mandatory 5 Pillars, forced 90/10 layouts) with art direction by niche and a motion budget.

## User decisions (2026-11-26)
- Conflict: **replace** the mandates (radical options stay available, chosen by niche, never forced).
- Format: **curate and integrate** into one skill + one workflow (no verbatim import of the 19 skills).
- Checkpoints: **2** (direction brief before code, final review before delivery).

## Critérios de Aceite
- [x] Quando o usuário pedir um site/landing (novo ou refatoração), o kit roteia para `/design`, que para 2x: Direction Brief e Review
- [x] Quando o agente planejar animações, cada uma tem frequência + propósito nomeado; revelação em toda seção e `ease-in` em UI são reprovados
- [x] Nenhum arquivo do kit ainda obriga "5 Pilares", "design estático = falha", "challenge readability" ou layout 90/10 forçado
- [x] A direção visual vem do nicho (arquivo de direção por nicho), não de radicalismo fixo
- [x] Gosto aprendido em correções vai para `DESIGN.md` do projeto (proposto, aprovado, depois escrito)
- [x] Docs sincronizados (ARCHITECTURE, READMEs, guias PT/EN, release notes, routing) e testes do kit passando

## Tasks
- [x] Task 1: Criar `.agent/skills/design-engineering/` (SKILL.md índice + motion-decisions, choreography, motion-audit, motion-performance, interaction-craft, stress-test, taste-memory, prototype-variants, motion-vocabulary) → Verify: frontmatter válido, todos os arquivos linkados no índice
- [x] Task 2: Criar `.agent/skills/premium-design-orchestrator/niche-art-direction.md` (direção de arte por nicho, sem URLs inventadas) → Verify: cobre os 14 nichos do orquestrador
- [x] Task 3: Criar `.agent/workflows/design.md` (modos NEW/ELEVATE, 2 checkpoints, Awwwards 4 critérios) → Verify: frontmatter `description`
- [x] Task 4: Substituir mandatos em `frontend-specialist.md`, `premium-tech-stack/SKILL.md`, `premium-design-orchestrator/SKILL.md` (+ palette-library), `frontend-design/SKILL.md` + `animation-guide.md`, `hover-effects/SKILL.md` → Verify: grep dos mandatos retorna vazio
- [x] Task 5: Routing + docs (intelligent-routing, ARCHITECTURE, skills_guide, README/README_pt-BR, GUIA/USER_GUIDE, RELEASE_NOTES EN/PT, versão 3.43.0) → Verify: `sync_docs.py` + `pytest .agent/tests/`
- [x] Task 6: `doctor.py`, `checklist.py` seletivo, pressure scenario (writing-skills) documentado → Verify: saídas limpas

## Done When
- [x] Todas as tasks acima marcadas com evidência
- [x] Kit integrity tests passam

## Notes
Evidência (2026-11-26): `pytest .agent/tests/` 378 passed · `sync_docs.py --check` docs match disk (23 agents, 79 skills, 30 workflows, v3.43.0) · `doctor.py` 10/10 · `integrity_manifest.py verify` sem drift após `generate` · grep dos mandatos removidos vazio · referências internas entre arquivos sem links quebrados.

Pendente (writing-skills, REFACTOR): o cenário RED está documentado em `design-engineering/SKILL.md`; a reexecução GREEN numa landing page real com `/design` ainda não foi feita e é o próximo passo de validação.

Fonte: shallow clone de github.com/emilkowalski/skills (MIT, © 2026 Emil Kowalski) em scratchpad da sessão. Fora do escopo por decisão: write-swift, ask-sonner, animate-expo (React Native), ask-emil (o roteador vira o `/design`). Quem quiser o pacote original: `npx skills@latest add emilkowalski/skills`.

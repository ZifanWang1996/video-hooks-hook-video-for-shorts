# Site memory

<!-- site-memory/1 -->

What this site's agents (the engineer, its repairs, the designer and the maker) decided and learned, so a mistake fixed once stays fixed.
Every build, repair and design run reads it first. It is your file: edit, add or delete any line, and add sections of your own.
One line per entry: `- date · what — why: reason (from where)`.
An owner decision that relays your words reads `- date · intent — owner's words: "…" — examples, not rules: … — why: …`: your words kept verbatim, the intent in one sentence, and what you named only as an example.

## Owner decisions
_(none yet)_

## Never do
_(none yet)_

## Product decisions
- 2026-12-06 · Maker chose build: Patch the real shared clip library on both routes. Put a visible, keyboard-operable “Try Fern” button inside the tool with data-shipsite-example. In one click r — why: The frozen plan already specifies anonymous client-side catalog search, real examples, the two-frame preview/export and horizontally scrolling mobile filters (D14, D15, D19/T5). QA reproduced missing UI and empty results against SocialBu, w (from run_aad038cf-c2a-infra-qa)
- 2026-12-04 · 免费单片始终交付与竖屏预览完全一致的文件；订阅只卖经库存验收的主题备片包。 — why: 剪辑者先核对裁切再交付；保留收费但不卖生成点数，也不在免费路径设墙。 (from run_30cd01a1-0e4-design)

## Open issues
- 2026-12-05 · QA keeps finding: route-1:tool-state-unseen:state — /: clicking button.clip-tile "Fern unfurls10.88 s" switched it from [aria-pressed=false] to [aria-pressed=true], but it looks exactly the same before and after (same co — why: it blocked 2 QA rounds; fix its cause, and check an earlier fix did not bring it back [seen 2×] (from run_992148d3-e86)
- 2026-12-05 · QA keeps finding: route-2:tool-state-unseen:state — /hook-video-for-shorts/: clicking button.clip-tile "Fern unfurls10.88 s" switched it from [aria-pressed=false] to [aria-pressed=true], but it looks exactly the same bef — why: it blocked 2 QA rounds; fix its cause, and check an earlier fix did not bring it back [seen 2×] (from run_992148d3-e86)

## Lessons
- 2026-12-04 · 双框验收应等原画完整播完再查竖屏成片开始播放；只调长测试等待，不改播放顺序、速度或状态。 — why: 蕨叶样片原画长 10.88 秒，两个页面实测约 11.8 秒才切到竖屏，8 秒会误判。 (from run_90e9480b-fd2)

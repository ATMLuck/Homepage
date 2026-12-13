# 海岸主题插画

插画由内置图像生成工具 image_gen 生成，使用站主提供的樱奈子三视图作为角色参考。网页使用 WebP 文件。联系信笺保留透明背景，日景和月夜使用相同的画面比例，以便切换主题时保持构图一致。

`postcards.webp` 包含四幅等大的封面。按从左到右、从上到下的顺序，对应 `config/projects.json` 中的 `assistant`、`cottage`、`islands` 和 `campus`。新增项目时可以省略 `cover`，此时页面使用原有的 `icon` 字段。

## 生成提示词

### [夏日海岸 · 日景](./coast-day.webp)

参考图为水手服版-三视图.png。

```text
Use case: illustration-story. Create a spectacular original wide landscape anime key visual for a personal homepage, 16:9 composition, full bleed illustration only. Use the attached turnaround ONLY as model sheet for the ONE character 樱奈子, faithfully keep her identity, hair color, costume including snowflake crest, eyes and white cat ears. Do NOT draw any model sheet or duplicated views.
A candid joyful moment in a sunlit Japanese seaside hill town on a perfect clear day. Eye-level medium portrait, one girl from head through waist at the RIGHT, her torso slightly turned away towards the sea on the left, leaning into the breeze and looking back directly at us with an infectious warm open-mouth smile, soft blush, big sparkling blue eyes. Her white furry cat ears with pink inner fur are both fully visible against the blue sky, her long glossy vivid cyan to ultramarine twin tails flowing in broad graceful sweeping arcs across and out the right edge, fine windswept flyaway hairs catching the light, classic royal blue and white long-sleeve sailor uniform with blue bow and tiny gold/blue snowflake shield on chest as reference. Modest wholesome slice of life pose, arms naturally down below frame, no hands near face. Strong memorable silhouette.
Composition very important: wide wallpaper. The CENTER of her FACE is at 71% from the left and 38% from the top, tips of ears at 9% from top. Large expressive face, head including ears about 45 percent of frame HEIGHT. Waist at bottom edge. Keep LEFT 42% free of subject, broadly light with airy pale white sunlit sky and soft clouds, naturally low contrast for type added later. No empty panel, continuous artwork edge to edge.
Background: breathtaking depth, luminous aqua to cornflower blue sky behind her, spectacular white billowing cumulus clouds, tiny white seagulls, sunlit sparkling turquoise sea with tiny white sailboat, a distant blue-green headland and layered light-colored roofs stepping down to a picturesque seaside bay in bottom third, a diagonal coastal rail at bottom right. A few pink cherry blossom clusters framing the very top RIGHT corner, a sprinkling of delicate windblown pink sakura petals across the sky. Clear summery sunshine, crisp vivid blues, high-key warm sun rim light from upper left, petals and pinpricks of glinting light. Polished high-end Japanese 2D anime visual novel cover quality, finely detailed hand-painted environment, beautifully precise varied fine colored linework, luminous cel shading with soft atmospheric colors, intricate jewel-like eyes, gorgeous sky gradients. Clean finish. NO text, NO typography, NO lettering, no watermark, no border, no UI, no logo. No other characters.
```

### [夏日海岸 · 月夜](./coast-night.webp)

参考图为上面的日景原图。

```text
Use case: lighting-weather. Input: the provided daylight coastal anime panorama is the edit target. Change ONLY time of day and lighting to a breathtaking, richly colored moonlit summer night for the dark theme of the very same website. Keep EXACTLY the same large 16:9 composition, crop, subject's smile, white cat ears, jewel eyes, snowflake crest, proportions, palette of her costume, blue twin tails, petals, silhouette, coastline, structures, railing and original beautiful fine anime linework. The sky is now deep indigo-blue with myriad tiny sparkling stars, a glowing crescent moon in the former open sky just LEFT of her ear (x 47%, y 13%) and a couple slender distant shooting star trails. Dark blue billowing clouds, moonlight sparkling on the bay and warm golden and pink dots of light from the coastal village. Deep navy colors in the left half. Luminous turquoise rim light on her hair, softly glowing blue, violet and pink highlights, peach reflected lantern light on her face, still clearly readable and friendly. Cherry blossoms illuminated by moonlight. Cinematic, rich saturated night colors. No text, no logos, no UI, no frame, no new characters. Full bleed.
```

### [项目封面与指南相片](./postcards.webp)

参考图为水手服版-三视图.png。

```text
Use case: illustration-story. Create ONE wide 16:9 high resolution sprite atlas: a perfectly equal 2x2 grid of four distinct beautiful widescreen Japanese 2D anime landscape illustrations for portfolio project covers. Hard straight seams at x=50% and y=50% EXACTLY. NO divider lines or frames or spacing, all 4 edge-to-edge. No words, letters, typography, no numbers or watermark anywhere. All key subjects centered in the middle of each of their own quadrants, so that cropping off the outer 10% of each scene is safe. Richly detailed and vibrant high-end animated film style, finely painted backgrounds, luminous spring daylight and warm highlights, appealing, clear shapes, crisp color design, each scene a unique place.
TOP LEFT quadrant ONLY: use the single cyan twin-tailed anime catgirl from the attached reference sheet. A cute lively close-up of her at a sunlit computer desk typing on a laptop, wearing big white headphones with blue details, her white furry cat ears above the headphones, radiant blue eyes looking at us, blue and white sailor uniform, playful open smile and a wink, flowing cyan twin tails. A single white floating chat bubble with a small pink heart. Background a cozy study with shelves and dappled sunlight.
TOP RIGHT quadrant: an idyllic cozy white seaside Japanese wooden cottage with sky blue roof, one cozy attic dormer window, a red mailbox, blue hydrangeas, vines and a white picket fence by the sea, horizon, dreamy large clouds and seagulls, bright turquoise summertime daylight. No people.
BOTTOM LEFT quadrant: lush charming vibrant pixel art of an original sunny side scrolling platformer scene, floating grass-topped rocky islands, one tiny pure white pixel cat midjump, three gold pixel stars leading to a fluttering red triangular flag, rolling blue-green forest hills and blocky puffy clouds, joyful retro 16-bit mood. No UI or text.
BOTTOM RIGHT quadrant: dramatic upward view through tropical palm trees at a beautiful terracotta-red brick contemporary university campus and white geometric walkways in Shenzhen, reflecting pools, a radiant peach and lavender sunset sky, warm pink clouds, evening lights. Faint elegant glowing cyan network lines and connection nodes in the air. No people.
Four separate compositions, all panoramic, seamless flush edges. Character appears ONLY in top left scene. No text.
```

### [联系信笺贴纸](./letter.webp)

参考图为水手服版-三视图.png。

```text
Use case: illustration-story. For a site's "contact me" panel, create a charming polished die-cut sticker of the exact blue twin-tailed white cat-ear mascot 樱奈子 from the attached reference turnaround (identity and outfit reference only), transformed into the cutest tiny 2-head-high chibi. Isolated on real transparent background. ONE complete full-body chibi character, hovering leaping in joy with a sweet open smile and huge sparkling blue eyes and rosy cheeks, body leaning slightly to our left, holding out a large white airmail envelope with a pink heart seal and blue edge stripes clasped in both hands toward us. Fluffy white cat ears, swirled cyan and sapphire twin tails billowing to the right, white cat tail, royal blue-and-white sailor uniform with long white sleeves, navy skirt, white knee socks, tiny brown shoes. A couple of small golden sparkle stars and pink love heart at the sides. Crisp colored anime linework, rich saturated cel shading, glossy highlights, clean readable silhouette with a narrow white sticker keyline encircling the character. Square composition, fill the canvas, entire figure including ears, feet and hair inside the frame with small clear margin. No shadow behind figure, no background, no panel, no text, no watermark.
```

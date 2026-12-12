# 울림이 전생 캐릭터 7종 — 이미지 생성 프롬프트

전생 테스트 결과 화면에 쓸 캐릭터입니다. 울림이(백호)가 7개 무형유산의 장인 옷을 입고 그 종목의 도구를 든 모습이에요.

## 쓰는 법

1. 이미지 생성 도구에 **`assets/gongmyeong-baekho-transparent.png`** 을 참고 이미지로 올립니다.
2. 아래 **공통 부분**을 붙여 넣고, 바로 뒤에 **종목별 부분**을 붙여 넣습니다. (공통 + 종목 = 프롬프트 하나)
3. 7장의 그림체가 맞도록 **조각장을 먼저 만든 뒤**, 마음에 든 결과를 두 번째 참고 이미지로 같이 올려서 나머지 6장을 만듭니다.
4. 배경은 흰색입니다. 웹에서 배경을 빼서 쓸 거라면 공통 부분의 `Background` 줄을 초록 배경 줄로 바꾸세요 (기존 울림이 영상과 같은 방식).

| 종목 | 전생 한 줄 | 옷 | 손에 든 것 | 포인트 색 |
|---|---|---|---|---|
| 조각장 | 한 번 새긴 건 끝까지 지키는 사람 | 흰 저고리 · 남색 앞치마 · 남색 머리띠 | 정과 망치, 은입사 무늬를 새기는 금속판 | 은색 · 남색 |
| 소목장 | 치수부터 재고 차곡차곡 쌓는 사람 | 삼베 저고리 · 호두색 앞치마 | 대패, 대팻밥, 곱자, 짜맞춤 나무 조각과 작은 소반 | 호두 갈색 · 소나무 빛 |
| 창호장 | 닫힌 곳에 빛 들 틈을 내는 사람 | 베이지 저고리 · 황토색 조끼 | 한지 바른 꽃살 창 (빛이 비쳐 나옴) | 따뜻한 꿀빛 · 나무색 |
| 단청장 | 어디서든 자기 색이 보이는 사람 | 크림색 저고리 · 물감 점 앞치마 | 가는 붓, 오방색 물감 접시, 연꽃 덩굴 단청 서까래 | 뇌록 초록 · 주홍 |
| 대고장 | 먼저 북을 울리고 시작하는 사람 | 흰 저고리 · 빨간 허리띠 · 빨간 머리띠 | 자기 키만 한 큰북과 높이 든 북채 | 빨강 · 금색 |
| 모필장 | 한 올씩 모아 끝내 해내는 사람 | 쪽빛 저고리 · 짙은 남색 조끼 | 완성한 붓, 털 묶음, 빗, 대나무 붓걸이 | 먹색 · 쪽빛 · 대나무 초록 |
| 하향주 장인 | 천천히 익어 오래 남는 사람 | 흰 저고리 · 연분홍 앞치마 · 흰 머릿수건 | 옹기 술독, 바가지, 연꽃, 고두밥 바구니 | 연분홍 · 청자 비취색 |

- 하향주는 결과를 보는 사람이 어릴 수도 있어서 **마시는 모습, 잔, 취한 얼굴은 넣지 않습니다** (술을 빚는 모습만).
- 그림 속 글자는 깨져서 나오기 쉬워서 **글자·한자·숫자는 모두 빼도록** 했습니다. 종목 이름은 웹 화면에서 글자로 붙입니다.

---

## 공통 부분 (모든 종목 앞에 붙이기)

```
Use the attached image as the exact character reference: "Ullimi", a round, chubby baby white tiger mascot.
Keep its identity exactly the same: soft short fluffy white fur with a plush 3D look, the same dark-gray stripe shapes on the forehead, cheeks, sides and the ringed tail, pink inner ears, a small black triangle nose, the tiny smiling "ω" mouth, and solid glossy dark-brown bead eyes (no eyelids, no eyelashes, no white sclera, no iris rings). Same proportions: very large round head, short round body, stubby paws and feet, about two heads tall. Do not make it more realistic, slimmer, older, or human-like, and do not change the face.

Style: soft 3D plush figure render, gentle studio light from the upper left, soft contact shadow under the feet, warm and cute, fine detail on fur, fabric and wood.
Framing: full body, front three-quarter view, character centered and filling about 70% of the frame height, all of the ears, paws, tail and props fully visible with generous margins. Square 1:1.
Background: flat solid pure white (#FFFFFF), no floor line, no room, no scenery.
Clothing must be traditional Korean Joseon-era working hanbok (jeogori jacket and baji trousers), sized for the chubby body, not Chinese or Japanese clothing. All tools must be traditional Korean.
Absolutely no text, letters, Korean or Chinese characters, numbers, logos, seals or watermarks anywhere, including on clothes and props.
```

초록 배경으로 만들 때는 `Background` 줄을 이것으로 바꿉니다.

```
Background: flat uniform chroma green #00FF00, no shadows on the background, no floor line, no scenery.
```

---

## 1. 조각장 — 정과 망치로 금속에 무늬를 새기는 장인

```
ROLE: in a past life, Ullimi was a Korean metal engraving master (jogakjang).
OUTFIT: plain off-white cotton jeogori and baji with the sleeves tied back by a cord, a deep navy work apron, and a thin navy headband.
PROPS: in one paw a slim pointed steel chisel (jeong), in the other a small wooden mallet. In front of it, on a low wooden block, a small round silver plate set on a dark resin pad, half engraved with a fine, flowing vine-and-flower line pattern, with a few thin inlaid silver lines catching the light. A couple of tiny metal shavings on the block.
POSE AND MOOD: leaning slightly toward the plate, about to tap the chisel, carefully focused but still smiling. Delicate, patient, steadfast.
ACCENT COLORS: silver and deep navy.
```

## 2. 소목장 — 나무를 짜 맞춰 가구를 만드는 장인

```
ROLE: in a past life, Ullimi was a Korean wood furniture joinery master (somokjang).
OUTFIT: undyed natural hemp jeogori and baji with rolled sleeves, a walnut-brown canvas work apron, and one small curl of wood shaving caught on an ear.
PROPS: holding a traditional Korean wooden hand plane (daepae) on a pale pine board with both paws, a long thin curl of wood shaving rising from the plane. Beside it a small wooden soban tray made with neat interlocking joints, a few loose wooden pieces showing their mortise-and-tenon joints, and an L-shaped wooden carpenter's square.
POSE AND MOOD: standing at the board, measuring and smoothing it step by step, calm and tidy. Planned, thrifty, meticulous.
ACCENT COLORS: walnut brown and warm pine.
```

## 3. 창호장 — 문살을 엮어 한옥의 문과 창을 짜는 장인

```
ROLE: in a past life, Ullimi was a Korean traditional door and window maker (changhojang).
OUTFIT: light beige jeogori and baji with a soft ochre vest.
PROPS: holding up with both paws a small wooden window frame with an intricate Korean flower-lattice pattern (kkotsal), backed with translucent white hanji paper. Warm golden light glows through the paper from behind, and a soft lattice-shaped shadow falls across the character's belly.
POSE AND MOOD: lifting the lattice window to one side as if opening it to let the light in, bright, curious and hopeful. Open to change, balanced, sees opportunities.
ACCENT COLORS: warm honey light and natural wood brown.
```

## 4. 단청장 — 건물에 색과 무늬를 그려 입히는 장인

```
ROLE: in a past life, Ullimi was a Korean dancheong painting master who paints colorful patterns on palace and temple woodwork (dancheongjang).
OUTFIT: soft cream jeogori and baji with the sleeves tied back, a light apron with a few tiny dots of colorful paint, and a little smudge of green paint on one paw.
PROPS: a thin pointed paint brush in one paw, and in the other a small white ceramic palette dish holding the five traditional dancheong colors: malachite green, cobalt blue, vermilion red, yellow ochre and white. Next to it, a short wooden rafter end painted with a bright dancheong lotus-and-vine pattern in green, blue, red and white.
POSE AND MOOD: adding a final brushstroke to the rafter, proud and playful, full of flair. Artistic, expressive, charming.
ACCENT COLORS: dancheong green (malachite) and vermilion.
```

## 5. 대고장 — 나무 통에 가죽을 씌워 큰북을 만드는 장인

```
ROLE: in a past life, Ullimi was a Korean big-drum maker (daegojang).
OUTFIT: white jeogori and baji, a red sash tied around the round belly, and a red headband whose ends flutter.
PROPS: a large Korean barrel drum (buk) almost as tall as Ullimi, standing on a low wooden stand, with a tight pale leather drumhead fastened by rows of round brass tacks, a red-lacquered drum body, and a simple three-colored swirl (samtaegeuk) on the drumhead. One paw holds a wooden drumstick (bukchae) raised high, ready to strike.
POSE AND MOOD: mid-swing, energetic and joyful, one foot slightly lifted, the tail curled up with excitement. A starter who sets things in motion, driven, lively.
ACCENT COLORS: red and brass gold.
```

## 6. 모필장 — 털을 골라 붓을 매는 장인

```
ROLE: in a past life, Ullimi was a Korean writing-brush making master (mopiljang).
OUTFIT: indigo-dyed jeogori and baji with a dark navy vest.
PROPS: sitting at a small low wooden desk, holding up a finished traditional Korean writing brush with a bamboo handle and a neatly pointed tip made of layered pale and light-brown animal hair. On the desk: a small bundle of loose brush hair being sorted, a fine wooden comb, and a little bamboo brush stand with several brushes of different sizes hanging from it.
POSE AND MOOD: seated, looking closely at the brush tip, quiet and deeply concentrated, gently content. Focused, steady, diligent.
ACCENT COLORS: ink black, indigo and bamboo green.
```

## 7. 하향주 장인 — 찹쌀과 누룩으로 술을 빚는 장인

```
ROLE: in a past life, Ullimi was a Korean traditional rice-wine brewing master of Hahyangju, a Daegu wine whose name means "the scent of lotus".
OUTFIT: white jeogori and baji, a pale lotus-pink apron, and a white cloth head wrap tied at the top of the head.
PROPS: a round brown onggi earthenware fermentation jar about as tall as Ullimi's waist, with its woven straw lid set beside it. Ullimi gently stirs inside the jar with a long wooden paddle. Next to the jar: a small woven basket of steamed glutinous rice, a cake of nuruk (fermentation starter), and a pink lotus flower with a round lotus leaf.
POSE AND MOOD: unhurried and gentle, warm and kind, enjoying the slow work. Lasting bonds, ease, warm-hearted.
IMPORTANT: show only the brewing work. No drinking, no cups or bowls near the mouth, no bottles, no flushed or drunk expression.
ACCENT COLORS: lotus pink and celadon jade green.
```

---

## (선택) 흑백 선 그림 버전

사용자 웹이 흰 바탕에 검은 선 디자인이라, 색 있는 캐릭터가 화면에서 튀면 공통 부분의 `Style` 줄을 이것으로 바꿔 보세요.

```
Style: clean black ink line drawing on white, even thin outlines like a technical illustration, light gray hatching for the stripes and shadows, no color fills except the dark-brown eyes, keeping the plush round silhouette.
```

## 만든 뒤 확인할 것

- 눈이 참고 그림처럼 **검갈색 구슬 눈**인지 (흰자·속눈썹이 생기면 다시 만들기)
- 줄무늬 모양과 꼬리 고리가 그대로인지
- 옷이 한복(저고리·바지)인지, 중국·일본 옷처럼 보이지 않는지
- 그림 어디에도 글자가 없는지
- 7장의 크기·각도·빛 방향이 같은지 (결과 화면에서 나란히 봐도 어색하지 않게)

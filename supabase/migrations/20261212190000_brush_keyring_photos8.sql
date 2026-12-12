-- 한 올(모필장 붓 키링) 상품 사진을 새 판매용 사진 8장 순서대로.
-- 대표(파랑) → 다섯 색 → 가까이 본 결 → 휴대폰에 대기(NFC) → 토트백 → 필통 → 백팩 → 선물 상자
-- 여러 번 돌려도 같은 결과가 나온다.
update public.products set images = array[
  'goods/mopiljang_keyring.webp',
  'goods/mopiljang_keyring_colors.webp',
  'goods/mopiljang_keyring_detail.webp',
  'goods/mopiljang_keyring_nfc.webp',
  'goods/mopiljang_keyring_tote.webp',
  'goods/mopiljang_keyring_pencilcase.webp',
  'goods/mopiljang_keyring_backpack.webp',
  'goods/mopiljang_keyring_giftbox.webp'
]::text[]
where id = 'brush-keyring';

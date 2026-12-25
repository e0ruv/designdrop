# DesignDrop

무료로 쓸 수 있는 디자인 리소스를 라이선스와 함께 정리한 깔끔한 디렉터리입니다.
`https://e0ruv.github.io/designdrop/`

## 구성

| 경로 | 내용 |
| --- | --- |
| `index.html` | 페이지 골격, SEO·Open Graph 메타, SVG 심볼 스프라이트 |
| `css/style.css` | 화이트·라이트 테마 (노션·애플·스위스 인덱스 느낌) 스타일 |
| `js/app.js` | 데이터 로드, 카테고리·라이선스 필터, 실시간 검색, 북마크(localStorage) |
| `data/resources.json` | 리소스 데이터 (20개 · 5개 카테고리) |
| `icons/` | SVG 파비콘, PNG 앱 아이콘, OG 이미지 (`og-image.png` 1200×630) |
| `robots.txt`, `sitemap.xml`, `manifest.webmanifest` | 검색·설치 메타 |
| `work/` | 테스트·스크린샷 (`.gitignore` — 저장소에 올라가지 않음) |

## 데이터 형식 (`data/resources.json`)

```jsonc
{
  "meta": {
    "updated_at": "2026-12-25",
    "count": 20,
    "update_note": "…"
  },
  "resources": [
    {
      "id": "noonnu",
      "name": "눈누 (Noonnu)",
      "category": "fonts",                // fonts | mockups | icons | photos_textures | tools
      "license": "commercial_free",        // commercial_free | open_source | freemium
      "license_note": "…",                // 확인한 라이선스 요약
      "summary": "…",                     // 1~2문장 소개
      "url": "https://noonnu.cc",
      "affiliate_url": null,
      "tags": ["한글", "무료 폰트", "상업용"],
      "verified_at": "2026-12-25",
      "featured": true
    }
  ]
}
```

- 카테고리 라벨: `fonts` 무료 폰트 · `mockups` 목업·3D · `icons` 아이콘·SVG · `photos_textures` 사진·텍스처 · `tools` 컬러·툴
- 라이선스 라벨: `commercial_free` 상업 무료 · `open_source` 오픈소스 · `freemium` 무료 플랜
- 링크는 `affiliate_url || url` 을 사용합니다. 현재 제휴 링크는 전부 `null` 입니다.
- 푸터의 `마지막 업데이트: YYYY-MM-DD · N개 리소스` 는 `meta.updated_at` 과 실제 리소스 수에서 동적으로 만들어집니다.
- 리소스를 추가·수정할 때는 공식 사이트에서 라이선스를 직접 확인하고 `verified_at` 을 갱신한 뒤 `meta.count` 도 맞춰 주세요.

## 기능

- 카테고리 필터 (`전체`, `무료 폰트`, `목업·3D`, `아이콘·SVG`, `사진·텍스처`, `컬러·툴`)
- 라이선스 필터 (`전체`, `상업 무료`, `오픈소스`, `무료 플랜`)
- 실시간 검색 (이름·요약·태그, `/` 키로 포커스, `Esc`/버튼으로 지우기)
- 북마크 (`localStorage` — `designdrop:bookmarks`, `designdrop:bookmarksOnly`) 및 "북마크만 보기" 토글
- 반응형 그리드 (1440 3열 · 1024 이하 2열 · 720 이하 1열), 320px까지 가로 넘침 없음

## 로컬 확인

```bash
cd designdrop
python3 -m http.server 8137
# http://127.0.0.1:8137/
```

Playwright 검증 (로컬 서버 자동 기동, 1440·390·320 뷰포트):

```bash
PLAYWRIGHT_BROWSERS_PATH=/workspace/.pw-browsers \
LD_LIBRARY_PATH=/workspace/.libs/usr/lib/x86_64-linux-gnu \
python3 work/test_designdrop.py
```

아이콘·OG 이미지 재생성:

```bash
PLAYWRIGHT_BROWSERS_PATH=/workspace/.pw-browsers \
LD_LIBRARY_PATH=/workspace/.libs/usr/lib/x86_64-linux-gnu \
python3 work/gen_assets.py
```

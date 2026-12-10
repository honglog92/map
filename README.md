# Ma(p)

즉흥 여행자를 위한 내 주변 찾기 웹앱.
현재 위치 주변의 음식점, 카페, 주차장, 화장실, 볼거리 등을 찾아 Google 지도로 바로 길찾기를 엽니다.

- `index.html` — 앱 (설정 화면에서 Google Maps API 키 입력)
- `manifest.webmanifest`, `icons/` — 홈 화면 설치용 아이콘
- `yelp-worker.js` — Yelp 검색용 Cloudflare Worker 중계 서버 (선택)

위치 기능은 https 주소(GitHub Pages 등)에서만 동작합니다.

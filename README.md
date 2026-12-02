# 디비존 홈페이지

첫 화면은 캐릭터와 함께 둘러보는 디비존 사옥입니다. 기존 회사 소개·오라클 서비스 페이지는 `/company.html`에서 제공합니다.

## 개발과 빌드

```sh
npm ci
npm run build
npm run preview
```

- `index.html`, `campus/`: 사옥 화면·보행·층 선택·안내 상담.
- `company.html`, `App.tsx`: 기존 회사 소개와 서비스.
- `public/campus/`: 사옥 원화·캐릭터·글꼴.
- `public/avatar.html`, `public/via3.glb`: 기존 상담 캐릭터.
- `public/campus-release.json`: 적용 판본과 원화 지문.

상담은 안내에 도착한 뒤 사용자가 시작을 누를 때 기존 `https://bot.dbzone.kr/lead-generation-7o4fpsk`를 엽니다. 실제 상담 처리는 해당 서비스에서 수행합니다.

## 운영 반영

공식 저장소 `paks11299958-code/5-dbzone`의 `main` 반영으로 기존 자동 배포를 사용합니다. 운영 주소는 `https://www.dbzone.kr/`입니다. 서버에 파일을 직접 복사하지 않습니다.

배포 후 첫 화면 판본, 정적 자산 응답, 층 선택, 안내 상담 연결, `/company.html`과 사옥 복귀를 확인합니다. 변경을 되돌릴 때는 해당 반영 커밋을 되돌리는 새 커밋을 `main`에 반영하고 동일하게 운영 주소를 확인합니다.

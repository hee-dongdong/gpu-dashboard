# GPU 현황 페이지

GPU 사용 현황을 보여주는 정적 페이지입니다. 이 저장소에는 데이터가 없습니다.
페이지를 열면 토큰을 묻고, 그 토큰으로 비공개 데이터 저장소(`<계정>/gpu-dashboard-data`)의 `data.json`을 GitHub API로 읽어 옵니다.

- 토큰: fine-grained, 데이터 저장소 하나에 Contents 읽기 권한만. 브라우저 localStorage에만 저장됩니다.
- 배포: `main`에 push하면 `.github/workflows/deploy.yml`이 빌드해서 GitHub Pages에 올립니다.
- 개발: `npm ci && npm run dev`. 다른 데이터 주소를 쓰려면 `VITE_DATA_URL`을 지정합니다.

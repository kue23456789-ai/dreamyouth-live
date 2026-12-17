# schoolchurch.pages.dev (스쿨처치 전용 주소)

GitHub Pages의 스쿨처치 페이지를 `https://schoolchurch.pages.dev` 주소로 보여주는 Cloudflare Pages 프로젝트예요.

- 스쿨처치 신청: https://schoolchurch.pages.dev/
- 스쿨처치 관리: https://schoolchurch.pages.dev/admin

예전 주소 https://dreamyouth.pages.dev/school 도 계속 열려요.

배포 (schoolchurch-api 폴더에서):

```
npx wrangler pages deploy ../schoolchurch-proxy --project-name schoolchurch --branch main
```

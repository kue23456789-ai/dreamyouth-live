# dreamyouth.pages.dev (짧은 주소)

GitHub Pages 사이트를 `https://dreamyouth.pages.dev` 주소로 보여주는 Cloudflare Pages 프로젝트예요.
내용은 GitHub Pages에서 그대로 가져오므로, 사이트를 고쳐도 다시 배포할 필요가 없어요.

- 홈: https://dreamyouth.pages.dev/
- 스쿨처치: https://schoolchurch.pages.dev (예전 주소 /school 로 오면 자동으로 이동)

`_worker.js`를 고쳤을 때만 다시 배포:

```bash
cd schoolchurch-api
npx wrangler pages deploy ../pages-proxy --project-name dreamyouth --branch main
```

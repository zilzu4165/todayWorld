---
name: publish
description: 완성된 콘텐츠를 git에 커밋·푸시해서 GitHub Pages 블로그에 자동 배포한다. 콘텐츠 제작 마지막 단계. /sns 완료 후 실행.
---

# 블로그 배포

오늘 만든 콘텐츠를 커밋·푸시하면 GitHub Actions가 정적 블로그를 빌드해 GitHub Pages로 배포한다.

## 진행 순서

1. **로컬 빌드 검증**: `node scripts/build-site.mjs` 실행 — 에러 없이 끝나고 `_site/`에 오늘 포스트가 생성되는지 확인한다. 실패하면 푸시하지 말고 원인을 고친다.

2. **커밋 & 푸시**:
   - `git status`로 변경분 확인 (posts/, research/, issues/ 등)
   - 커밋 메시지: `post: YYYY-MM-DD 글제목` 형식
   - `git push origin main`

3. **배포 확인**: 푸시 후 GitHub Actions의 "Deploy blog to GitHub Pages" 워크플로우가 성공했는지 확인한다 (약 1분 소요). 원격 저장소의 Actions 탭 또는 `git ls-remote` 등으로 확인이 어려우면 배포 URL을 직접 열어 오늘 글이 보이는지 확인한다.

4. **사용자에게 보고**: 배포된 글의 URL(`https://<계정>.github.io/<리포>/posts/YYYY-MM-DD-슬러그/`)과 블로그 홈 URL을 알려준다. sns.md의 `[블로그 링크]` 자리에 이 URL을 채워 넣는다.

## 주의

- 리포는 공개(public)다 — posts/뿐 아니라 research/, issues/의 노트도 함께 공개된다는 점을 기억할 것.
- 빌드 산출물 `_site/`는 .gitignore에 있으므로 커밋하지 않는다 (Actions가 매번 새로 빌드).

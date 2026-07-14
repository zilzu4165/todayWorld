# todayWorld — 데일리 경제/금융 콘텐츠 파이프라인

슈카월드처럼 매일 화제가 되는 경제/금융 이슈 하나를 골라 깊게 파고들어 설명하는 콘텐츠를 만드는 프로젝트. 산출물은 블로그 글(네이버/티스토리 복붙용 md + 웹용 html)과 SNS 콘텐츠(인스타 카드뉴스, 스레드/X 스레드).

## 일일 워크플로우 (반자동)

| 단계 | 커맨드 | 산출물 |
|---|---|---|
| 1. 이슈 후보 수집 | `/find-issues` | `issues/YYYY-MM-DD.md` (후보 5개 + 추천) |
| 2. 주제 선택 | 사용자가 직접 고름 | — |
| 3. 딥 리서치 | `/research <주제>` | `research/YYYY-MM-DD-슬러그.md` |
| 4. 글 작성 | `/write` | `posts/YYYY-MM-DD-슬러그/post.md`, `post.html` |
| 5. SNS 콘텐츠 | `/sns` | `posts/YYYY-MM-DD-슬러그/sns.md` |
| 6. 블로그 배포 | `/publish` | 커밋·푸시 → GitHub Pages 자동 배포 |
| 7. 기타 게시 | 사용자가 네이버/티스토리/SNS에 수동 업로드 | — |

사용자가 "오늘 거 시작하자" 같은 말을 하면 `/find-issues`부터 시작한다. 각 단계는 이전 단계의 오늘 날짜 파일을 읽어서 이어진다.

## 규칙

- **날짜**: 파일명의 날짜는 항상 `date +%Y-%m-%d`로 확인한 오늘 날짜. 슬러그는 영문 소문자-하이픈.
- **스타일**: 모든 글은 [templates/style-guide.md](templates/style-guide.md)를 따른다. 구어체 스토리텔링, 인물 중심 서사, 숫자는 체감 비유, 투자 권유·정치 진영 논리 금지.
- **사실 확인**: 핵심 숫자와 사실은 출처 2개 이상 교차 확인. 미확인 정보는 명시적으로 표시.
- **한국어**: 모든 산출물과 사용자 커뮤니케이션은 한국어.

## 자동화

- **매일 오전 7시(로컬)** scheduled task `todayworld-morning-issues`가 `/find-issues`와 동일한 작업을 자동 실행해 `issues/오늘날짜.md`를 만들어 둔다 (이미 파일이 있으면 건너뜀). 앱이 꺼져 있으면 다음 실행 시점에 실행된다.
- **GitHub Pages 블로그**: https://zilzu4165.github.io/todayWorld/ — main에 푸시하면 GitHub Actions(`.github/workflows/deploy-pages.yml`)가 `scripts/build-site.mjs`로 빌드해 자동 배포. 리포는 공개(public)이므로 research/·issues/ 노트도 공개된다. 로컬 미리보기: `node scripts/build-site.mjs` 후 launch.json의 `blog-preview` 서버.

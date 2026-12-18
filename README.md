# 정하경 포트폴리오

[GitHub 프로필](https://github.com/hakyaung)과 공개된 프로젝트 자료를 바탕으로 구성한 한국어 포트폴리오입니다.

## 실행

이 폴더에서 `npm run dev` 또는 `node server.js`를 실행하고 [로컬 홈페이지](http://127.0.0.1:4173/)를 엽니다. PowerShell에서 npm 스크립트가 제한되면 `npm.cmd run dev`를 사용하세요. 서버는 Ctrl+C로 종료합니다.

별도 패키지 설치나 빌드가 필요 없습니다. `index.html`을 직접 열어도 본문과 아카이브를 볼 수 있습니다. 클립보드와 GitHub 연결은 브라우저의 로컬 파일 정책에 따라 제한될 수 있습니다.

## 배포

[공개 주소](https://www.jhkpf.com/)는 Vercel이 이 저장소의 `main` 브랜치를 그대로 배포한 사이트입니다. `main`에 푸시하면 자동으로 새로 배포됩니다.

`vercel.json`은 빌드가 없는 정적 사이트라고 알려 주는 설정입니다. 이 파일이 없으면 Vercel이 `app.js`를 서버 프로그램으로 잘못 실행해 500 오류가 납니다. `.vercelignore`에 적힌 파일은 공개 주소에 올라가지 않습니다.

메신저에 링크를 보낼 때 나오는 제목, 설명, 이미지는 `index.html`의 `og:` 항목과 `assets/share.jpg`에서 가져옵니다. 메신저는 `content.js`를 읽지 않으므로 이름이나 소개를 바꾸면 이 항목도 함께 고치세요.

## 내용 수정

`content.js`를 UTF-8로 저장하고 새로 고칩니다.

| 위치 | 수정할 내용 |
| --- | --- |
| `profile` | 이름, 영문명, 상단의 이름 표기, GitHub 계정명, 이메일, 첫 화면 문구 |
| `story`, `journey` | 자기소개, 핵심어, 관심 분야별 학습 기록. 확인한 기간만 `date`에 입력 |
| `projects` | 선정 프로젝트와 분야, 상세 기록 및 링크. 각 분야의 첫 항목이 대표작 |
| `skills` | 기술을 적용한 작업과 학습 중인 분야 |
| `vision`, `closing` | 진로 목표와 마지막 문장 |
| `repositoryFallback` | GitHub에 연결할 수 없을 때 표시할 저장소 이름 |

### 프로젝트 추가

`projects` 배열에 아래 형식으로 항목을 추가합니다. 이름만 확인된 경우에는 `id`와 `name`만 입력해도 됩니다. 미확인 정보는 빈 문자열이나 빈 배열로 두면 숨겨집니다.

```js
{
  id: 'my-project', // 다른 항목과 겹치지 않는 식별자
  name: '내용 입력',
  fields: [], // 분야를 입력하면 필터가 자동으로 생깁니다.
  summary: '',
  date: '',
  problem: '',
  role: '',
  tech: [],
  approach: '',
  result: '',
  lesson: '',
  highlight: '', // 카드에서 강조할 측정 결과 한 줄
  flow: [], // 처리 과정. 상세 창에 표시되며, 전용 그림이 없으면 카드 그림을 대신합니다.
  links: { GitHub: '', '데모': '', '문서': '' }
},
```

학습 기록이나 기술 설명에서 상세 창을 열려면 해당 항목의 `project`에 같은 `id`를 넣습니다. `skills`는 `status` 값이 같은 항목끼리 묶어 보여줍니다.

비교 데이터가 있다면 Lite R-CNN의 `comparison` 형식을 참고하세요. 대표작 자리에서는 두 번째 열을 막대로 그립니다. 단위가 `ms`이면 막대가 측정된 시간 그대로 움직입니다.

### 프로젝트 그림

카드와 상세 창의 그림은 `app.js`의 `drawings`에 프로젝트 `id`와 같은 이름으로 들어 있습니다. 내용을 설명하는 그림이며 측정 자료가 아닙니다. 새 프로젝트에 그림이 없으면 `flow`의 단계가 대신 표시됩니다.

소개의 합성곱 데모는 20×20 비행기 그림에 윤곽 커널을 실제로 적용한 결과입니다. 기록과 별개인 학습용 예시입니다.

**GitHub 저장소 탐색**을 열면 GitHub 공개 API에서 소유한 공개 저장소를 최근 푸시 순으로 가져옵니다. 포크, 비어 있는 저장소와 계정 소개 저장소는 제외합니다. 결과는 열린 페이지에서 5분 동안 재사용합니다. 저장소 이름과 언어로 검색할 수 있습니다. 네트워크나 API 요청 한도 문제로 연결에 실패하면 미리 기록한 목록을 안내와 함께 보여줍니다. 이때는 이름으로만 검색할 수 있습니다.

새 공개 저장소는 이 탐색 목록에 자동으로 나타납니다. 대표작의 역할·성과는 직접 검토한 다음 `projects`에 추가합니다. GitHub 계정을 변경하면 `repositoryFallback`과 개별 프로젝트 링크도 함께 바꾸세요.

## 유리 효과

`glass` 클래스가 붙은 버튼과 메뉴는 뒤쪽 화면을 실제로 굴절시킵니다. `app.js`의 `refraction`이 요소 크기에 맞춰 볼록한 유리 가장자리의 기울기를 구하고, 스넬의 법칙(굴절률 1.5)으로 빛이 밀리는 거리를 계산합니다. 색마다 굴절 정도를 조금 다르게 해 가장자리에 색이 갈라집니다.

굴절은 Chrome, Edge 등 Chromium 계열 브라우저에서만 보입니다. Safari와 Firefox에서는 흐림과 반사광만 적용됩니다. 유리의 조상 요소에 `filter`, `opacity`, `mask`, `view-transition-name`을 주면 뒤쪽 화면이 보이지 않게 되니 주의하세요.

## 자료 출처

- [공개 프로필 README](https://github.com/hakyaung/hakyaung/blob/main/README.md)에서 학과, 영문명, 연락처, 개인별 기여와 한영 혼합 손글씨 OCR의 평가 범위를 확인했습니다.
- [Lite R-CNN의 CPU 비교 보고서](https://github.com/AI-Engineering-Teamproject/Lite-R-CNN/blob/main/outputs/evaluation_runs/20261101_054559/REPORT.md)에서 같은 이미지 1,000장에 대한 추론 시간 중앙값과 AP를 가져왔습니다. AP는 백분율 소수점 첫째 자리로 반올림했습니다.
- [Argus-V](https://github.com/ljg5489/Argus-V), [RADU](https://github.com/ComputerVision-Detector/RADU), [PytoCpp-CNN](https://github.com/hakyaung/PytoCpp-CNN), [드론 프로젝트](https://github.com/hakyaung/Hybrid_Drone_Control_Platform)의 공개 문서와 코드를 참고했습니다.
- 글꼴은 Pretendard와 Manrope입니다. 배포할 때 `assets`에 있는 두 글꼴의 라이선스도 함께 포함하세요.
- `portfolio-sans.woff2`는 Pretendard에서 이 사이트에 쓰는 글자만 남긴 파일입니다. 글을 고쳐 새 한글이 생기면 나머지 상용 한글을 담은 `portfolio-sans-more.woff2`를, 거기에도 없는 글자는 원래 `pretendard.woff2`를 브라우저가 자동으로 받습니다. 세 파일을 모두 배포하세요. Pretendard 라이선스가 수정본에 같은 이름을 쓰지 못하게 해서 이름을 바꿨습니다.

## 배경 이미지

내장 이미지 생성 도구로 아래 두 장면을 만들고 WebP로 저장했습니다. 프로젝트 실물 사진과 구분되는 장식용 배경입니다.

### assets/orbit.webp

Use case: stylized-concept. A spectacular, ultra premium, photorealistic optical glass sculpture in space as a website visual asset, square 1:1. A single large, perfectly spherical, extremely clear thick liquid crystal glass orb floats weightless against an almost black deep midnight-navy space. Inside the glass orb we see a beautiful refracted miniature Earth seen from orbit, in deep Prussian blue with intricate silver-white clouds and a luminous curved blue atmosphere, mostly in the lower half, fading to dark up high. Top third of sphere remains visibly transparent with internal optical reflections. The glass is the hero. The lens has a substantial rounded double meniscus rim like an immersive crystal ball, strong brilliant silver white specular highlights at upper left and subtle champagne reflection along lower right edge, gorgeous curved caustics, elegant luminous streak of cool light. Around this globe, two or three extremely fine silver-white elliptical light trails like orbital paths sweeping diagonally from lower left to upper right, curving behind then in front of the sphere. A tiny bright warm-white point travels on one orbit. A few scattered pinprick stars and faint dark navy volumetric haze behind it. Refined understated sophisticated, dimensional, cinematic, beautiful balanced asymmetry, beautiful space photography meets luxury Apple optical product render. Strong intentional silhouette, impeccable detail. COMPOSITION: centered glass orb diameter 65% of square image width. Orb fully visible. Dark very clean near-black outer margins that blend into a dark website. Thin orbital paths can reach edges. No ground, no horizon outside the sphere, no stand, no spaceship, no lettering, no numbers, no symbols, no watermarks, no HUD, no typography, no UI. No bright nebulae, no neon colors, no plastic, no clutter.

### assets/sunrise.webp

Use case: photorealistic-natural. A widescreen 16:9 cinematic aerospace photograph for a website background, the magnificent vista of orbital sunrise from space. Low Earth orbit. The thin graceful arc of the Earth spans from left to right across the bottom 40% of the frame, a delicate, very bright blue atmosphere and a tiny spectacular white-gold sliver of sunrise just cresting the planet at the center horizontally, with extremely soft warm golden glow where light meets deep ice blue. Sun height at 64% from top. High fidelity beautifully detailed cloud ridges, ocean at night, deep shadow in foreground. Subtle pinpricks of stars in vast, clean, dark midnight navy negative space across full top 56% of image to support text overlay. Poetic minimalist composition. Crisp, tactile, breathtakingly realistic. Restrained palette of black, steel blue, electric ice blue and champagne gold. No text, no UI, no graphics, no glass ball, no space vehicles, no people, no logos, no land masses dominating the horizon, no borders.

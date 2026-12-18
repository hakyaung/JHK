// 이 파일의 내용을 바꾸고 브라우저를 새로 고치면 반영됩니다.
// 프로젝트의 id는 성장 기록과 기술 섹션에서 상세 화면을 열 때 사용합니다.
const portfolio = {
  profile: {
    name: '정하경',
    englishName: 'Ha Kyung Jeong',
    brand: 'Hakyung',
    github: 'hakyaung',
    email: 'hk100456@naver.com',
    eyebrow: 'AI Software Student',
    headline: '실제 시스템을 움직이는 개발자를 향해',
    intro: [
      'AI소프트웨어를 전공하며 C++과 AI/ML을 공부합니다.',
      '항공우주·방산 분야의 시스템 소프트웨어 개발을 꿈꿉니다.'
    ]
  },
  story: {
    title: ['코드 한 줄이', '어떻게 움직임이 될까?'],
    paragraphs: [
      '선문대학교 AI소프트웨어학과에서 공부하고 있습니다. 제가 궁금한 건 모델이 답을 내놓기까지 컴퓨터 안에서 일어나는 일입니다.',
      '파이썬으로 쓰인 합성곱 신경망을 C++로 옮기면서, 같은 계산도 데이터를 메모리에 담는 방식에 따라 실행 시간이 달라진다는 걸 배웠습니다.',
      '이제는 그 계산이 컴퓨터 밖으로 이어지는 과정에 관심이 있습니다. 카메라가 읽은 장면이 어떻게 기체의 움직임으로 이어질까요?'
    ],
    keywords: ['C++', 'AI/ML', '임베디드', '항공우주']
  },
  // 날짜를 확인한 경우에만 date를 입력하세요. 순서는 관심 주제의 흐름입니다.
  journey: [
    { title: '연산을 직접 구현하다', topic: 'C++', project: 'cnn',
      text: '합성곱과 풀링을 직접 구현하며 배열의 인덱스와 역전파 과정에서 기울기가 이동하는 경로를 따라갔습니다.' },
    { title: '모델의 속도와 정확도를 함께 보다', topic: 'Computer Vision', project: 'lite',
      text: '경량 객체 탐지 모델의 구조를 시각화하고, 같은 이미지에서 CPU 추론 시간과 탐지 정확도가 어떻게 달라지는지 비교했습니다.' },
    { title: '모델의 판단 과정을 들여다보다', topic: 'AI/ML', project: 'argus',
      text: 'AI 에이전트가 도구를 호출하기 직전, 모델 내부에 어떤 신호가 남는지 알아보기 위해 각 층의 활성값을 수집했습니다.' },
    { title: '화면 밖의 시스템으로', topic: 'Systems', project: 'drone',
      text: '드론 시뮬레이션과 비행 기록을 살펴보며, 센서 입력이 실제 장치의 동작으로 이어지는 과정에 관심을 넓히고 있습니다.' }
  ],
  // 첫 프로젝트가 전체 보기의 대표작입니다. 비어 있는 필드는 화면에서 숨깁니다.
  // 각 프로젝트의 links에는 실제로 공개된 자료만 넣으세요.
  projects: [
    {
      id: 'lite', name: 'Lite R-CNN', fields: ['컴퓨터 비전'],
      summary: 'CPU에서 객체를 더 빠르게 찾기 위해 모델을 가볍게 만들고, 정확도의 변화를 비교했습니다.',
      problem: 'CPU에서 Faster R-CNN의 추론 시간을 줄이려면 탐지 정확도를 얼마나 양보해야 할까요?',
      role: 'v2·v3 모델 구조 시각화와 CPU 추론 속도·정확도 분석',
      tech: ['PyTorch', 'MobileNetV3', 'FPN', 'COCO'],
      approach: '팀은 MobileNetV3를 기반으로 특징을 추출하고, v3에서는 작은 물체의 정보를 살리기 위해 해상도가 높은 특징 맵을 추가했습니다. 세 모델을 같은 COCO val2017 이미지 1,000장으로 비교했습니다.',
      result: 'Faster R-CNN과 비교하면 v3의 CPU 추론 시간 중앙값은 1,756.04ms에서 257.31ms로 줄었습니다. 같은 평가에서 전체 AP는 33.1%에서 27.2%로 낮아졌습니다.',
      lesson: '처리 시간이 가장 짧았던 v3와 정확도가 가장 높았던 기준 모델이 달랐습니다. 어떤 모델을 쓸지는 허용할 수 있는 지연 시간과 필요한 정확도를 함께 보고 정해야 합니다.',
      comparison: {
        caption: 'CPU 추론 비교', note: 'COCO val2017 공통 1,000장 · 배치 크기 1',
        columns: ['모델', '중앙값 (ms)', 'AP (%)'],
        rows: [['Faster R-CNN', '1,756.04', '33.1'], ['Lite R-CNN v2', '278.49', '29.0'], ['Lite R-CNN v3', '257.31', '27.2']]
      },
      links: {
        GitHub: 'https://github.com/AI-Engineering-Teamproject/Lite-R-CNN',
        '벤치마크 보고서': 'https://github.com/AI-Engineering-Teamproject/Lite-R-CNN/blob/main/outputs/evaluation_runs/20261101_054559/REPORT.md'
      }
    },
    {
      id: 'argus', name: 'Argus-V', fields: ['언어 모델'], date: '2026.09 – 2026.11',
      summary: 'AI 에이전트가 도구를 호출하기 전에 권한 위반의 징후를 찾는 연구입니다.',
      problem: '실행 직전의 모델 내부 정보만으로 허용되지 않은 도구 호출을 구분할 수 있을까요?',
      role: 'GPT-OSS-20B의 층별 활성값과 전문가 라우팅 신호 수집 및 은닉 상태 분석',
      tech: ['GPT-OSS-20B', 'Hooks', 'MoE'],
      approach: '모델에 훅을 연결해 도구를 선택하는 시점의 내부 값을 기록했습니다. 팀은 이 값으로 산출한 위험 점수를 시기와 도구별로 나눠 비교했습니다.',
      result: '권한 위반과 함께 변하는 신호는 관찰했지만, 같은 도구를 사용한 호출끼리는 위반 여부를 충분히 구별하지 못했습니다. 실제 호출 차단에는 사용하지 않았습니다.',
      flow: ['도구 호출 직전', '은닉 상태 수집', '위험 점수 비교'],
      links: { '팀 GitHub': 'https://github.com/ljg5489/Argus-V', '개인 포크': 'https://github.com/hakyaung/Argus-V' }
    },
    {
      id: 'radu', name: 'RADU', fields: ['OCR', '컴퓨터 비전'],
      summary: '손으로 그린 순서도를 웹에서 편집할 수 있는 SVG로 변환합니다.',
      problem: '종이 위의 글자와 도형, 화살표를 각각 수정할 수 있는 순서도로 복원하려면 어떻게 해야 할까요?',
      role: 'OCR 모델 선정, 인식 파이프라인 통합 및 출력 평가에 참여',
      tech: ['Python', 'OCR', 'FastAPI', 'SVG'],
      approach: '순서도의 도형과 화살표를 찾고 글자를 인식한 뒤, 각 요소의 연결 관계를 복원합니다. 사용자는 웹 편집기에서 인식 결과를 바로잡을 수 있습니다.',
      result: '팀 캡스톤 시제품에서 손그림을 편집 가능한 순서도로 만들고 SVG, JSON, PNG, PDF로 내보낼 수 있습니다.',
      flow: ['손그림 순서도', '구조 분석과 OCR', 'SVG 편집'],
      links: { GitHub: 'https://github.com/ComputerVision-Detector/RADU' }
    },
    {
      id: 'ocr', name: '한영 혼합 기술 손글씨 OCR', fields: ['OCR', '언어 모델'],
      summary: '한국어와 영어가 섞인 손글씨 기술 노트의 문자 인식 오류를 줄이는 연구입니다.',
      problem: '한글과 영문 용어가 한 페이지에 섞인 필기를 더 정확하게 읽을 수 있을까요?',
      role: '손글씨 이미지 데이터로 시각 언어 모델 미세 조정',
      tech: ['Qwen2.5-VL-7B', '4-bit QLoRA', 'OCR'],
      approach: 'RADU와 별도로 진행한 연구입니다. 기술 노트 이미지 146장으로 구성된 데이터셋을 사용해 Qwen2.5-VL-7B를 4비트 QLoRA로 미세 조정했습니다.',
      result: '이미지 24장을 사용한 내부 평가에서 문자 오류율(CER)이 24.26%에서 17.10%로 낮아졌습니다.',
      highlight: '내부 평가 24장에서 문자 오류율 24.26% → 17.10%',
      flow: ['한영 혼합 필기', 'QLoRA 미세 조정', '문자 오류율 평가'],
      links: { '연구 기록': 'https://github.com/hakyaung/hakyaung/blob/main/README.md#handwritten-ocr-research--korean-and-english' }
    },
    {
      id: 'cnn', name: 'PytoCpp-CNN', fields: ['C++', '컴퓨터 비전'],
      summary: '파이썬으로 작성된 DeepConvNet을 C++ 표준 라이브러리로 다시 구현했습니다.',
      problem: '신경망 안에서 다차원 배열과 기울기가 어떻게 이동하는지 직접 확인하고 싶었습니다.',
      role: '합성곱 신경망 계층과 순전파·역전파 연산 구현',
      tech: ['C++', 'STL', 'DeepConvNet'],
      approach: '중첩 vector로 4차원 텐서를 표현하고 im2col과 col2im을 구현했습니다. 풀링 과정에서 최댓값의 위치를 채널별로 저장해 역전파에 사용했습니다.',
      result: '합성곱 계층 6개와 완전연결 계층 2개로 구성한 신경망을 CPU에서 학습했습니다.',
      lesson: '파이썬의 인덱싱을 그대로 옮기려고 선택한 중첩 vector가 메모리 사용량과 캐시 효율에 미치는 영향을 체감했습니다.',
      flow: ['4차원 텐서', '합성곱과 풀링', '역전파'],
      links: { GitHub: 'https://github.com/hakyaung/PytoCpp-CNN', '구현 기록': 'https://blog.naver.com/hk100456/224376919938' }
    },
    {
      id: 'drone', name: 'Hybrid Drone Control Platform', fields: ['시스템', '컴퓨터 비전'],
      summary: '드론 시뮬레이션과 손동작 입력, 비행 기록 대시보드를 다루는 프로젝트입니다.',
      role: '', problem: '', result: '', lesson: '',
      tech: ['Python', 'AirSim', 'MediaPipe', 'OpenCV', 'Streamlit'],
      approach: 'AirSim 시뮬레이터와 카메라 입력을 다루는 파이썬 코드, SQLite에 저장한 기록을 시각화하는 Streamlit 대시보드로 구성됩니다.',
      flow: ['카메라 입력', '드론 시뮬레이션', '비행 기록'],
      links: { GitHub: 'https://github.com/hakyaung/Hybrid_Drone_Control_Platform' }
    }
  ],
  skills: [
    { name: 'C++', status: '프로젝트에 적용', project: 'cnn', text: '다차원 배열을 직접 다루며 합성곱과 역전파 연산을 구현했습니다.' },
    { name: 'AI/ML', status: '프로젝트에 적용', project: 'lite', text: '경량 모델을 비교할 때 같은 이미지와 실행 환경에서 지연 시간과 정확도를 측정한 결과를 분석했습니다.' },
    { name: '컴퓨터 비전', status: '프로젝트에 적용', project: 'radu', text: '손글씨와 도형이 섞인 순서도에서 글자를 읽을 수 있도록 OCR 모델을 선정하고 인식 과정에 연결했습니다.' },
    { name: '시스템 소프트웨어', status: '학습 중', text: '제한된 메모리와 연산 시간 안에 AI 모델을 실행하는 방법에 관심이 있습니다.' },
    { name: '임베디드', status: '학습 중', text: '카메라와 센서가 보낸 정보가 장치의 동작으로 이어지는 과정을 공부하고 있습니다.' }
  ],
  vision: {
    title: ['지상에서 배운 기술을', '하늘로 가져가고 싶습니다.'],
    text: '항공우주·방산 분야에서 제한된 자원으로 신뢰할 수 있게 동작하는 시스템 소프트웨어와 AI를 만들고 싶습니다.'
  },
  closing: '작업을 더 살펴보거나, 궁금한 점이 있다면 편하게 연락해 주세요.',
  // GitHub API가 응답하지 않을 때도 탐색할 수 있는 공개 저장소입니다.
  repositoryFallback: ['Hybrid_Drone_Control_Platform', 'PytoCpp-CNN', 'Baekjoon_Cpp', 'AirTouchPT', 'HandMouse', 'Mypage_Portfolio', 'Baekjoon_python', 'CodeUp_C']
};

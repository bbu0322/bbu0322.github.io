/* ==========================================================================
   REELHOUSE — 프로젝트 데이터 & 사이트 설정 (projects.js)
   --------------------------------------------------------------------------
   [새 프로젝트 추가 방법]
   1. 아래 `PROJECTS` 배열의 맨 앞 또는 맨 끝에 객체 `{ ... }`를 추가하세요.
   2. `category`는 다음 4개 중 하나를 사용합니다:
      - 'mv'         : 뮤직비디오
      - 'commercial' : 광고·브랜드
      - 'shorts'     : 숏폼·시리즈
      - 'brand-ip'   : 기획·IP
   3. `aspect`는 '16:9' 또는 '9:16'을 지정합니다.
      (works.html에서 16:9와 9:16이 자동으로 분리된 섹션에 배치됩니다.)
   4. `mediaType`은 'video' | 'series' | 'gallery' 중 하나입니다:
      - 'video'   : 단일 영상 (`videoSrc`에 MP4/WebM 경로 입력)
      - 'series'  : 에피소드 묶음 (`episodes` 배열 추가, 에피소드별 `ratio` 개별 지정 가능)
      - 'gallery' : 스토리보드/기획 슬라이드 (`galleryImages` 배열에 이미지 객체 추가)
   5. `featured: true`로 설정하면 index.html 홈 스테이지 주변 방사형 아이콘에
      최대 8개까지 자동으로 배치됩니다.
   6. 개수 배지, 카테고리 필터 카운트, 상세 모달은 이 배열 길이를 기준으로 자동 계산됩니다.
   ========================================================================== */

(function () {
  "use strict";

  // SVG 데이터 URI 임시 썸네일 생성기 (실제 이미지 연결 시 파일 경로로 교체)
  function makeCover(opts) {
    const w = opts.ratio === "9:16" ? 540 : 960;
    const h = opts.ratio === "9:16" ? 960 : 540;
    const accent = opts.accent || "#F2CF66";
    const bg1 = opts.bg1 || "#12151C";
    const bg2 = opts.bg2 || "#1D2230";
    const code = escapeXml(opts.code || "REELHOUSE");
    const title = escapeXml(opts.title || "PROJECT");
    const sub = escapeXml(opts.sub || "");
    const ratio = escapeXml(opts.ratio || "16:9");

    const titleSize = opts.ratio === "9:16" ? 52 : 62;
    const titleY = opts.ratio === "9:16" ? h * 0.5 : h * 0.52;
    const subY = titleY + (opts.ratio === "9:16" ? 58 : 54);
    const padX = opts.ratio === "9:16" ? 44 : 64;

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${bg1}"/>
      <stop offset="100%" stop-color="${bg2}"/>
    </linearGradient>
    <radialGradient id="glow" cx="78%" cy="22%" r="60%">
      <stop offset="0%" stop-color="${accent}" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="${accent}" stop-opacity="0"/>
    </radialGradient>
    <pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse">
      <path d="M 48 0 L 0 0 0 48" fill="none" stroke="rgba(255,255,255,0.045)" stroke-width="1"/>
    </pattern>
  </defs>
  <rect width="${w}" height="${h}" fill="url(#g)"/>
  <rect width="${w}" height="${h}" fill="url(#glow)"/>
  <rect width="${w}" height="${h}" fill="url(#grid)"/>
  <rect x="24" y="24" width="${w - 48}" height="${h - 48}" rx="16" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="1.5"/>
  <circle cx="${padX}" cy="64" r="6" fill="${accent}"/>
  <text x="${padX + 18}" y="69" font-family="JetBrains Mono, monospace" font-size="18" font-weight="600" fill="rgba(244,244,241,0.82)" letter-spacing="2">${code}</text>
  <text x="${w - padX}" y="69" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="16" fill="rgba(244,244,241,0.52)">${ratio}</text>
  <text x="${padX}" y="${titleY}" font-family="Space Grotesk, Pretendard, sans-serif" font-size="${titleSize}" font-weight="700" fill="#F4F4F1" letter-spacing="-1">${title}</text>
  <text x="${padX}" y="${subY}" font-family="Pretendard, sans-serif" font-size="24" fill="rgba(244,244,241,0.68)">${sub}</text>
  <line x1="${padX}" y1="${h - 76}" x2="${w - padX}" y2="${h - 76}" stroke="rgba(255,255,255,0.12)" stroke-width="1"/>
  <text x="${padX}" y="${h - 46}" font-family="JetBrains Mono, monospace" font-size="15" fill="${accent}">TEMP KEY VISUAL · REPLACE IN projects.js</text>
</svg>`;
    return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
  }

  // 홈 방사형 원형 아이콘용 SVG 데이터 URI
  function makeIcon(opts) {
    const accent = opts.accent || "#F2CF66";
    const bg1 = opts.bg1 || "#171A22";
    const bg2 = opts.bg2 || "#0E1015";
    const monogram = escapeXml(opts.monogram || "JT");
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160">
  <defs>
    <radialGradient id="ig" cx="30%" cy="25%" r="80%">
      <stop offset="0%" stop-color="${accent}" stop-opacity="0.32"/>
      <stop offset="55%" stop-color="${bg1}"/>
      <stop offset="100%" stop-color="${bg2}"/>
    </radialGradient>
  </defs>
  <rect width="160" height="160" rx="80" fill="url(#ig)"/>
  <circle cx="80" cy="80" r="68" fill="none" stroke="rgba(255,255,255,0.14)" stroke-width="1.5"/>
  <circle cx="80" cy="36" r="5" fill="${accent}"/>
  <text x="80" y="94" text-anchor="middle" font-family="Space Grotesk, sans-serif" font-size="44" font-weight="700" fill="#F4F4F1" letter-spacing="-1">${monogram}</text>
</svg>`;
    return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
  }

  function escapeXml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&apos;");
  }

  // 사이트 공통 정보 (TODO: 실제 연락처·이력서·SNS 주소로 교체)
  window.JISU_CONFIG = {
    brand: "REELHOUSE",
    nameKr: "민지수",
    nameEn: "JISU MIN",
    roleLabel: "JISU MIN · AI CREATIVE PRODUCER",
    statusText: "Open to new roles",
    timezone: "Asia/Seoul",
    // TODO: 실제 이메일 주소로 교체하세요.
    email: "jisu.min@example.com",
    // TODO: 실제 이력서 PDF 경로 또는 URL로 교체하세요. (예: "assets/Jisu-Min-Resume.pdf")
    resumeUrl: "#resume-todo",
    socials: [
      { label: "Email", handle: "jisu.min@example.com", href: "mailto:jisu.min@example.com", note: "TODO: 이메일 교체" },
      { label: "Resume", handle: "PDF 다운로드 슬롯", href: "#resume-todo", note: "TODO: 이력서 PDF 연결" },
      { label: "YouTube", handle: "@jisu-tv", href: "https://youtube.com", note: "TODO: 채널 URL 교체" },
      { label: "Instagram", handle: "@jisu.tv", href: "https://instagram.com", note: "TODO: 계정 URL 교체" },
      { label: "LinkedIn", handle: "in/jisumin", href: "https://linkedin.com", note: "TODO: 프로필 URL 교체" },
    ],
    // 홈 화면 'Watch Showreel' 버튼 연결용 쇼릴 모달 데이터
    showreel: {
      id: "showreel-2026",
      title: "REELHOUSE — 2026 Showreel",
      subtitle: "Original AI Films · Commercials · Music Videos · Character IP",
      category: "mv",
      badgeLabel: "Showreel",
      aspect: "16:9",
      mediaType: "video",
      runtime: "01:20",
      role: "Planning · AI Gen · Editing · VFX · Sound",
      tools: ["Higgsfield AI", "Google Flow", "ComfyUI", "SUNO", "Premiere Pro", "After Effects"],
      year: "2026",
      accentColor: "#F2CF66",
      thumbnail: makeCover({
        code: "REELHOUSE · SHOWREEL",
        title: "2026 SHOWREEL",
        sub: "취향은 실행으로, 상상은 스트리밍으로.",
        ratio: "16:9",
        accent: "#F2CF66",
        bg1: "#0E1016",
        bg2: "#211D15",
      }),
      // TODO: 최종 쇼릴 MP4 경로를 입력하세요. (예: "assets/videos/showreel-2026.mp4")
      videoSrc: "",
      summary:
        "병아리 인턴의 사소한 하루부터 톡 쏘는 브랜드 필름, 잔상이 남는 뮤직비디오까지. 민지수(JISU MIN)의 주요 작업 하이라이트를 1분 20초로 압축한 대표 쇼릴입니다.",
      processNotes: [
        "기획·스토리보드 단계에서 리듬과 전환 컷의 호흡을 먼저 설계했습니다.",
        "AI 영상 생성 시 배경음악을 배제(NO BGM)하고 현장음·효과음을 분리해 후반 믹싱 자유도를 확보했습니다.",
        "Premiere Pro 컷 리듬과 After Effects 모션 그래픽으로 서로 다른 장르의 톤을 하나로 묶었습니다.",
      ],
      checklist: [
        "16:9 와이드 프레임 기준 타이틀 세이프존 및 자막 가독성 검수",
        "NO BGM 소스 확보 및 SUNO·ElevenLabs 사운드 트랙 별도 믹싱",
        "장면 전환 색온도·필름 그레인 톤 일관성 유지",
      ],
      galleryImages: [],
    },
  };

  // 카테고리 메타데이터 (탭 순서 및 라벨)
  window.JISU_CATEGORIES = [
    { id: "all", label: "전체" },
    { id: "mv", label: "뮤직비디오" },
    { id: "commercial", label: "광고·브랜드" },
    { id: "shorts", label: "숏폼·시리즈" },
    { id: "brand-ip", label: "기획·IP" },
  ];

  // 전체 프로젝트 배열 (새 프로젝트 추가 시 아래 형식을 복사해 붙여넣으세요)
  window.JISU_PROJECTS = [
    {
      id: "orbit-my-orbit",
      title: "ORBIT (ORBIT-3) — 'My Orbit'",
      subtitle: "3인조 가상 걸밴드 청춘 뮤직비디오",
      category: "mv",
      badgeLabel: "MV",
      aspect: "16:9",
      mediaType: "video",
      runtime: "03:00",
      role: "Concept · AI Scene Gen · Editing · AE Emblem",
      tools: ["Higgsfield AI", "Google Flow", "SUNO", "Premiere Pro", "After Effects"],
      year: "2026",
      accentColor: "#93C5FD",
      featured: true,
      monogram: "OB",
      icon: makeIcon({ monogram: "OB", accent: "#93C5FD", bg1: "#141B2B", bg2: "#0B0D14" }),
      thumbnail: makeCover({
        code: "ORBIT-3 · M/V",
        title: "MY ORBIT",
        sub: "우주·혜성·별 모티브 3인조 걸밴드 청춘 MV",
        ratio: "16:9",
        accent: "#93C5FD",
        bg1: "#0F1422",
        bg2: "#1A2238",
      }),
      // TODO: 실제 뮤직비디오 파일 경로를 입력하세요. (예: "assets/videos/orbit-my-orbit.mp4")
      videoSrc: "",
      summary:
        "우주, 혜성, 별을 모티브로 한 가상의 3인조 걸밴드 ORBIT의 3분 청춘 뮤직비디오. AI 영상 생성부터 장면 연출, 리듬감 있는 컷 편집, After Effects 키프레임 기반 커스텀 엠블럼 아웃트로까지 완성했습니다.",
      processNotes: [
        "밴드 멤버 3인의 비율·헤어·의상 디테일을 기준 시트로 고정해 씬 간 일관성을 유지했습니다.",
        "SUNO로 구성한 트랙 비트에 맞춰 클로즈업과 와이드 샷 전환을 수동 키프레임으로 정밀 편집했습니다.",
        "아웃트로 로고 엠블럼 모션은 After Effects로 직접 제작해 완성도를 높였습니다.",
      ],
      checklist: [
        "멤버 3인 얼굴·눈 모양·체형 비율 일관성 검수",
        "비트 마커 기반 컷 타이밍 및 조명 색온도 매칭",
        "NO BGM 원본 영상에서 악기·보컬 트랙 별도 싱크 결합",
      ],
      galleryImages: [],
    },
    {
      id: "the-suave-seoul",
      title: "THE SUAVE SEOUL",
      subtitle: "더 슈아브 서울 호텔 크리스마스 케이크 캠페인",
      category: "commercial",
      badgeLabel: "Commercial",
      aspect: "16:9",
      mediaType: "video",
      runtime: "00:30",
      role: "Brand Concept · AI Visual · Sound · Grading",
      tools: ["Dreamina", "Google Flow", "ElevenLabs", "Premiere Pro", "Photoshop"],
      year: "2026",
      accentColor: "#E5B97C",
      featured: true,
      monogram: "SS",
      icon: makeIcon({ monogram: "SS", accent: "#E5B97C", bg1: "#231B16", bg2: "#110E0C" }),
      thumbnail: makeCover({
        code: "CAMPAIGN · FILM",
        title: "THE SUAVE SEOUL",
        sub: "크리스마스 케이크 시즌 광고 캠페인",
        ratio: "16:9",
        accent: "#E5B97C",
        bg1: "#1A1411",
        bg2: "#2C211A",
      }),
      // TODO: 실제 광고 영상 경로를 입력하세요.
      videoSrc: "",
      summary:
        "가상의 럭셔리 호텔 '더 슈아브 서울 호텔'의 크리스마스 케이크 시즌 광고 콘셉트 필름. 브랜드의 클래식한 무드와 연말의 따뜻한 빛을 하나의 시네마틱 컷 흐름으로 설계했습니다.",
      processNotes: [
        "럭셔리 호텔 톤앤매너에 맞춘 조명 레퍼런스와 키 아트 프레임을 Photoshop으로 사전 정리했습니다.",
        "케이크 질감·패키지 형태가 컷마다 무너지지 않도록 시드와 카메라 무빙 범위를 제한해 생성했습니다.",
        "현장 앰비언스와 식기 ASMR 효과음을 분리해 고급스러운 몰입감을 살렸습니다.",
      ],
      checklist: [
        "제품 외형·로고 위치 프레임 단위 검수",
        "하이라이트 골드 톤 및 암부 블랙 레벨 균형 조정",
        "NO BGM 분리 오디오(앰비언스·보이스·BGM) 레벨 체크",
      ],
      galleryImages: [],
    },
    {
      id: "pomegranate-retro",
      title: "미남도 석류를 좋아해",
      subtitle: "레트로 음료 광고 오마주",
      category: "commercial",
      badgeLabel: "Commercial",
      aspect: "16:9",
      mediaType: "video",
      runtime: "00:35",
      role: "Creative Directing · AI Video · CM Song · Edit",
      tools: ["Higgsfield AI", "ComfyUI", "SUNO", "SpeechGen.io", "Premiere Pro"],
      year: "2026",
      accentColor: "#F27D72",
      featured: true,
      monogram: "석류",
      icon: makeIcon({ monogram: "석류", accent: "#F27D72", bg1: "#2A1518", bg2: "#140B0D" }),
      thumbnail: makeCover({
        code: "RETRO · AD",
        title: "미남도 석류를 좋아해",
        sub: "복고풍 음료 광고 오마주 캠페인",
        ratio: "16:9",
        accent: "#F27D72",
        bg1: "#1D1012",
        bg2: "#31171B",
      }),
      // TODO: 실제 광고 영상 경로를 입력하세요.
      videoSrc: "",
      summary:
        "익숙한 레트로 음료 광고의 시각적 문법과 중독적인 CM송 감성을 현대적인 AI 프로덕션으로 재해석한 오마주 광고 프로젝트. 유쾌한 템포와 제품 소구력을 동시에 잡았습니다.",
      processNotes: [
        "과거 TV CF 특유의 자막 리듬·화면 비율 감성을 분석해 현대적 와이드 포맷에 맞게 재구성했습니다.",
        "SUNO로 CM송을, SpeechGen.io로 내레이션 톤을 분리 제작해 대사 전달력을 높였습니다.",
        "제품 병 라벨과 석류 과즙 튀는 장면의 디테일을 후반 합성으로 보정했습니다.",
      ],
      checklist: [
        "제품 컬러(석류 레드) 채도 일관성 및 화이트밸런스 체크",
        "CM송 후렴·타이포 싱크 1프레임 단위 정밀 맞춤",
        "오디오 클리핑 방지 및 보이스 명료도 검수",
      ],
      galleryImages: [],
    },
    {
      id: "ppi-yo",
      title: "PPI-YO (삐요)",
      subtitle: "85~90cm 아기 병아리 인턴 시리즈",
      category: "shorts",
      badgeLabel: "Series",
      aspect: "9:16",
      mediaType: "series",
      runtime: "4 EPS",
      role: "Character IP · Directing · AI Video · Sound",
      tools: ["ComfyUI", "Google Flow", "Dreamina", "SUNO", "ElevenLabs", "Premiere Pro"],
      year: "2026",
      accentColor: "#F2CF66",
      featured: true,
      monogram: "삐요",
      icon: makeIcon({ monogram: "삐요", accent: "#F2CF66", bg1: "#2A2413", bg2: "#15120A" }),
      thumbnail: makeCover({
        code: "ORIGINAL IP · SERIES",
        title: "PPI-YO",
        sub: "병아리 인턴의 사소한 하루 (4부작)",
        ratio: "9:16",
        accent: "#F2CF66",
        bg1: "#18150D",
        bg2: "#2A2312",
      }),
      videoSrc: "",
      summary:
        "85~90cm 크기의 아기 병아리 인턴 캐릭터 '삐요'의 오리지널 IP 시리즈. 9:16 숏폼 코미디 3편과 스페셜 짧은 뮤직비디오까지, 캐릭터 일관성과 굿즈 OSMU 확장성을 염두에 두고 기획·제작했습니다.",
      processNotes: [
        "팬톤 #F2CF66 컬러·눈 모양·펠트 인턴 사원증 등 캐릭터 고정 요소를 문서화해 에피소드 간 편차를 줄였습니다.",
        "사무실 가구 배치와 소품 위치를 연속 씬 기준으로 통제해 몰입감을 유지했습니다.",
        "AI 생성 시 BGM을 제외하고 발소리·종이 넘김 같은 ASMR 효과음을 별도 설계해 코미디 타이밍을 살렸습니다.",
      ],
      checklist: [
        "캐릭터 키(85~90cm) 대비 책상·의자·인물 스케일 일관성 검수",
        "#F2CF66 시그니처 컬러 및 눈·부리 형태 유지 여부 확인",
        "9:16 모바일 플랫폼 UI 세이프존(상·하단·우측) 자막 회피 검수",
      ],
      // 에피소드별 비율(ratio)을 개별 지정하면 상세 모달 전환 시 플레이어 비율도 자동 변경됩니다.
      episodes: [
        {
          id: "ppiyo-ep01",
          code: "EP.01",
          title: "첫 출근, 사원증이 너무 커요",
          typeLabel: "9:16 숏폼",
          ratio: "9:16",
          runtime: "00:28",
          // TODO: EP.01 영상 경로 입력
          videoSrc: "",
          thumbnail: makeCover({
            code: "PPI-YO · EP.01",
            title: "첫 출근",
            sub: "사원증이 너무 큰 병아리 인턴",
            ratio: "9:16",
            accent: "#F2CF66",
            bg1: "#18150D",
            bg2: "#2B2413",
          }),
          description: "설레는 첫 출근날, 펠트 인턴 사원증을 목에 걸고 회전문을 통과하려는 삐요의 3초 훅 숏폼.",
        },
        {
          id: "ppiyo-ep02",
          code: "EP.02",
          title: "복사기와의 고요한 사투",
          typeLabel: "9:16 숏폼",
          ratio: "9:16",
          runtime: "00:32",
          // TODO: EP.02 영상 경로 입력
          videoSrc: "",
          thumbnail: makeCover({
            code: "PPI-YO · EP.02",
            title: "복사기 사투",
            sub: "버튼이 손에 닿지 않는 순간",
            ratio: "9:16",
            accent: "#F2CF66",
            bg1: "#1A160E",
            bg2: "#272215",
          }),
          description: "높은 복합기 앞에서 까치발과 발판으로 기지를 발휘하는 오피스 코미디 에피소드.",
        },
        {
          id: "ppiyo-ep03",
          code: "EP.03",
          title: "금요일 오후 5시 59분",
          typeLabel: "9:16 숏폼",
          ratio: "9:16",
          runtime: "00:25",
          // TODO: EP.03 영상 경로 입력
          videoSrc: "",
          thumbnail: makeCover({
            code: "PPI-YO · EP.03",
            title: "5시 59분",
            sub: "퇴근 직전 메신저 알림의 공포",
            ratio: "9:16",
            accent: "#F2CF66",
            bg1: "#16130C",
            bg2: "#2D2512",
          }),
          description: "가방을 싸자마자 울린 팀장님 알림음과 삐요의 180도 표정 변화를 ASMR 사운드와 결합.",
        },
        {
          id: "ppiyo-special",
          code: "SPECIAL",
          title: "삐요의 퇴근길 테마 (짧은 M/V)",
          typeLabel: "16:9 스페셜 MV",
          ratio: "16:9",
          runtime: "01:12",
          // TODO: 스페셜 MV 영상 경로 입력
          videoSrc: "",
          thumbnail: makeCover({
            code: "PPI-YO · SPECIAL M/V",
            title: "삐요의 퇴근길",
            sub: "Special · Short Music Video",
            ratio: "16:9",
            accent: "#F2CF66",
            bg1: "#18140C",
            bg2: "#2F2612",
          }),
          description: "SUNO 오리지널 트랙과 와이드 시네마 앵글로 확장한 삐요 스페셜 짧은 뮤직비디오.",
        },
      ],
      galleryImages: [],
    },
    {
      id: "maison-de-la-cour",
      title: "MAISON DE LA COUR",
      subtitle: "18세기 유화풍 바디로션 스토리보드",
      category: "brand-ip",
      badgeLabel: "Branding",
      aspect: "16:9",
      mediaType: "gallery",
      runtime: "4 CUTS",
      role: "Art Direction · Brand Concept · Storyboard",
      tools: ["Google AI Studio", "ComfyUI", "Photoshop"],
      year: "2026",
      accentColor: "#D8C3A5",
      featured: true,
      monogram: "MC",
      icon: makeIcon({ monogram: "MC", accent: "#D8C3A5", bg1: "#211D18", bg2: "#12100E" }),
      thumbnail: makeCover({
        code: "ART DIRECTION · STORYBOARD",
        title: "MAISON DE LA COUR",
        sub: "18세기 유화풍 바디로션 브랜드 스토리",
        ratio: "16:9",
        accent: "#D8C3A5",
        bg1: "#191612",
        bg2: "#2A241C",
      }),
      videoSrc: "",
      summary:
        "18세기 고전 유화의 빛과 질감에서 영감을 얻어 가상의 바디로션 브랜드를 기획하고, 세계관·패키지 무드·영상 전개를 스토리보드 슬라이드로 구체화한 아트 디렉션 프로젝트입니다.",
      processNotes: [
        "고전 명화의 키아로스쿠로(명암법)와 천 질감을 레퍼런스로 삼아 프롬프트 톤을 통일했습니다.",
        "브랜드 서사에 맞춰 도입-향기-피부 질감-패키지 엔딩의 4단계 비주얼 시퀀스를 설계했습니다.",
        "Photoshop에서 타이포그래피 위계와 프레임별 색감 밸런스를 마감했습니다.",
      ],
      checklist: [
        "전 컷 브러시 스트로크 질감 및 색온도 일관성 확인",
        "타이포그래피 대비 및 고전 무드 적합성 점검",
        "패키지 실루엣과 브랜드명 가독성 최종 검수",
      ],
      galleryImages: [
        {
          caption: "CUT 01 · 오프닝 — 커튼 사이로 번지는 18세기 오후의 창빛과 정물 무드",
          src: makeCover({
            code: "BOARD 01 / 04",
            title: "CUT 01 · OPENING",
            sub: "창빛과 고전 정물, 브랜드의 첫 인상",
            ratio: "16:9",
            accent: "#D8C3A5",
            bg1: "#1B1713",
            bg2: "#2C241B",
          }),
        },
        {
          caption: "CUT 02 · 향기 전개 — 꽃잎·실크·벨벳으로 시각화한 잔향 메타포",
          src: makeCover({
            code: "BOARD 02 / 04",
            title: "CUT 02 · SCENT",
            sub: "꽃잎과 실크로 풀어낸 탑·미들 노트",
            ratio: "16:9",
            accent: "#D8C3A5",
            bg1: "#1D1915",
            bg2: "#302820",
          }),
        },
        {
          caption: "CUT 03 · 텍스처 — 피부 위에 스며드는 유화 질감의 부드러운 전환",
          src: makeCover({
            code: "BOARD 03 / 04",
            title: "CUT 03 · TEXTURE",
            sub: "빛을 머금은 크림 텍스처 클로즈업",
            ratio: "16:9",
            accent: "#D8C3A5",
            bg1: "#171411",
            bg2: "#2A241D",
          }),
        },
        {
          caption: "CUT 04 · 엔딩 키 아트 — 패키지 실루엣과 엠블럼 타이틀 고정",
          src: makeCover({
            code: "BOARD 04 / 04",
            title: "CUT 04 · KEY ART",
            sub: "MAISON DE LA COUR 엔딩 프레임",
            ratio: "16:9",
            accent: "#D8C3A5",
            bg1: "#15120F",
            bg2: "#25201A",
          }),
        },
      ],
    },
    {
      id: "dodam-yamu",
      title: "도담야무",
      subtitle: "텀블러 브랜드 기획 & 비주얼 시스템",
      category: "brand-ip",
      badgeLabel: "Branding",
      aspect: "16:9",
      mediaType: "gallery",
      runtime: "3 CUTS",
      role: "Brand Naming · Concept · Key Art",
      tools: ["Google AI Studio", "Photoshop", "Dreamina"],
      year: "2026",
      accentColor: "#86EFAC",
      featured: true,
      monogram: "도담",
      icon: makeIcon({ monogram: "도담", accent: "#86EFAC", bg1: "#14221B", bg2: "#0B120E" }),
      thumbnail: makeCover({
        code: "BRAND · IP",
        title: "도담야무",
        sub: "일상의 단단한 리듬을 담는 텀블러 브랜드",
        ratio: "16:9",
        accent: "#86EFAC",
        bg1: "#0F1813",
        bg2: "#182920",
      }),
      videoSrc: "",
      summary:
        "‘도담야무’ 네이밍의 친근하고 야무진 인상에서 출발해, 휴대성과 일상의 리듬을 시각적으로 풀어낸 텀블러 브랜드 기획 및 키 아트 프로젝트입니다.",
      processNotes: [
        "타깃 라이프스타일(출근·운동·캠핑)별 컬러 팔레트와 핵심 메시지 톤을 정리했습니다.",
        "제품 비율이 일그러지지 않도록 Photoshop 가이드 위에서 목업 연출을 다듬었습니다.",
        "SNS·상세 페이지로 확장 가능한 모듈형 키 아트 그리드를 제안했습니다.",
      ],
      checklist: [
        "브랜드명 한글 조형 가독성 및 여백 밸런스 확인",
        "컬러 바리에이션 3종의 채도·명도 조화 점검",
        "라이프스타일 배경과 제품 그림자 접지감 검수",
      ],
      galleryImages: [
        {
          caption: "SLIDE 01 · 브랜드 네이밍 & 핵심 컨셉 방향",
          src: makeCover({
            code: "BRAND 01 / 03",
            title: "도담야무 · CONCEPT",
            sub: "건강하고 야무지게 채우는 하루의 한 모금",
            ratio: "16:9",
            accent: "#86EFAC",
            bg1: "#0F1813",
            bg2: "#1A2B22",
          }),
        },
        {
          caption: "SLIDE 02 · 컬러웨이 & 제품 키 비주얼 목업",
          src: makeCover({
            code: "BRAND 02 / 03",
            title: "도담야무 · COLORWAY",
            sub: "데스크·아웃도어를 아우르는 3톤 팔레트",
            ratio: "16:9",
            accent: "#86EFAC",
            bg1: "#111A15",
            bg2: "#1E3026",
          }),
        },
        {
          caption: "SLIDE 03 · 숏폼·상세 페이지 확장 애플리케이션",
          src: makeCover({
            code: "BRAND 03 / 03",
            title: "도담야무 · SYSTEM",
            sub: "SNS·패키지 적용 가이드 슬라이드",
            ratio: "16:9",
            accent: "#86EFAC",
            bg1: "#0E1612",
            bg2: "#17261E",
          }),
        },
      ],
    },
  ];
})();

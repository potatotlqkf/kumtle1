// Prenatal (태교) data for each week from 4 to 40
export interface PrenatalTask {
  id: string;
  category: "audio" | "physical" | "mind" | "nutrition";
  title: string;
  description: string;
  points: number;
}

export interface WeeklyGuide {
  week: number;
  babyName: string; // e.g., "사과 한 마리 크기"
  babySize: string; // e.g., "약 5cm"
  babyWeight: string; // e.g., "약 15g"
  babyStatus: string; // Developmental milestone description
  motherStatus: string; // Mother's physical symptom / mental advice
  tasks: PrenatalTask[];
  quote: string; // Romantic/warm motivational quote
}

export interface GiftItem {
  id: string;
  name: string;
  price: number;
  category: "toy" | "clothing" | "room" | "accessory";
  icon: string; // Lucide icon name or emoji
  description: string;
}

export const GIFT_SHOP_ITEMS: GiftItem[] = [
  { id: "g1", name: "폭신폭신 아기 딸랑이", price: 100, category: "toy", icon: "🧸", description: "소근육 발달과 청각 자극에 좋은 귀여운 면 오가닉 딸랑이" },
  { id: "g2", name: "모들모들 오가닉 배냇저고리", price: 200, category: "clothing", icon: "👕", description: "갓 태어난 살결을 감싸줄 무형광 유기농 배냇저고리" },
  { id: "g3", name: "별나라 회전 모빌", price: 300, category: "room", icon: "🌌", description: "방 안 가득 은은한 달빛과 회전 인형을 수놓는 오르골 모빌" },
  { id: "g4", name: "자장가 아기 애착인형", price: 150, category: "toy", icon: "🐰", description: "엄마 심장 장치 사운드가 나와 정서 안정을 주는 양모 허그 인형" },
  { id: "g5", name: "한 발짝 오가닉 아기 신발", price: 250, category: "clothing", icon: "👟", description: "세상에 내딛을 첫 걸음을 응원하는 한 손 크기의 수제 보행기 신발" },
  { id: "g6", name: "꿈나라 미니 아기 침대", price: 500, category: "room", icon: "🛏️", description: "파스텔톤 원목으로 마감되어 깊은 잠을 선물하는 프리미엄 유아 침대" },
  { id: "g7", name: "산뜻한 자장가 모자", price: 120, category: "clothing", icon: "👒", description: "딸기 꼭지 모양의 아기 면 보닛 모자" },
  { id: "g8", name: "앙증맞은 공룡 오버롤", price: 350, category: "clothing", icon: "🦖", description: "공룡 꼬리가 달린 세상에서 제일 귀여운 외출용 실내복" }
];

export const PRENATAL_WEEKS: Record<number, WeeklyGuide> = {
  4: {
    week: 4,
    babyName: "개똥이",
    babySize: "약 1mm",
    babyWeight: "약 1g 미만",
    babyStatus: "아기는 양수 속에서 아주 작은 씨앗 모양으로 안착했어요.",
    motherStatus: "몸살 기운이 오거나 미열이 느껴질 수 있으니 따뜻하게 휴식하세요.",
    quote: "꿈 속의 씨앗처럼, 아주 작은 생명이 우리 곁에 살며시 내려앉았어요.",
    tasks: [
      { id: "t-4-1", category: "audio", title: "부드러운 클래식 감상", description: "모차르트 자장가나 잔잔한 파도소리를 10분간 감상해요.", points: 50 },
      { id: "t-4-2", category: "physical", title: "가벼운 골반 순환 스트레칭", description: "나비자세를 취하고 호흡을 가다듬으며 골반을 이완해요.", points: 50 },
      { id: "t-4-3", category: "mind", title: "첫인사 손편지 적기", description: "아이의 첫 발견을 감격하며 다이어리에 심장을 담은 글을 적어요.", points: 80 },
      { id: "t-4-4", category: "nutrition", title: "엽산 챙겨 먹기", description: "태아 신경관 발달에 필수적인 엽산과 비타민 D를 섭취해요.", points: 50 }
    ]
  },
  8: {
    week: 8,
    babyName: "라즈베리 씨앗 크기",
    babySize: "약 1.5 ~ 2cm",
    babyWeight: "약 1 ~ 3g",
    babyStatus: "아기의 꼬리가 없어지고 손가락, 발가락 윤곽이 미세하게 생기는 중이에요.",
    motherStatus: "입덧이 최고조에 달할 수 있으니 수분 공급을 아끼지 말고 비스킷 등으로 달래보세요.",
    quote: "작은 라즈베리만 한 아기가, 매시간 큰 우주를 그려가며 자라고 있어요.",
    tasks: [
      { id: "t-8-1", category: "audio", title: "아침 인사를 나누는 육성 태교", description: "엄마 아빠 목소리로 배를 문지르며 다정한 인사를 전해주세요.", points: 60 },
      { id: "t-8-2", category: "physical", title: "15분 가벼운 동네 산책", description: "비타민 D 합성을 위해 햇빛을 쐬며 기분이 좋아지는 속도로 걸어요.", points: 50 },
      { id: "t-8-3", category: "mind", title: "나를 위한 긍정 마음 명상", description: "'나는 건강하고, 편안하며, 위대한 여정 안에 있다'고 읊조려보세요.", points: 50 },
      { id: "t-8-4", category: "nutrition", title: "가벼운 크래커와 수분 충전", description: "입덧 완화를 위해 상큼한 레몬티와 담백한 비스킷을 먹어요.", points: 50 }
    ]
  },
  12: {
    week: 12,
    babyName: "라임 크기",
    babySize: "약 5 ~ 6cm",
    babyWeight: "약 14 ~ 15g",
    babyStatus: "손톱과 발톱이 자라나고, 뇌와 근육이 활발히 연결되기 시작해 꼬물거리기 직전이에요.",
    motherStatus: "태반이 거의 완성되어 안정기에 접어듭니다. 입덧이 조금씩 가라앉는 시기입니다.",
    quote: "라임만큼 커진 아기가 이제 손가락을 꼼지락하며 신호를 보낼 거래요.",
    tasks: [
      { id: "t-12-1", category: "audio", title: "아기에게 동화책 읽어주기", description: "그림이 따뜻한 동화 한 편을 배꼽 소통구에 바짝 대어 낭독해요.", points: 60 },
      { id: "t-12-2", category: "physical", title: "가벼운 스쿼트 자세 5회", description: "든든한 지지대를 붙잡고 허리를 곧게 펴서 하체를 튼튼하게 다져요.", points: 50 },
      { id: "t-12-3", category: "mind", title: "임신 12주 기념 초음파 일기 작성", description: "정밀 초음파 사진에서 콧대나 손짓을 관찰해 벅찬 기록을 남겨요.", points: 85 },
      { id: "t-12-4", category: "nutrition", title: "신선한 키위나 딸기 간식", description: "철분 흡수를 돕고 미각을 돋우는 천연 비타민 C 과일을 간식으로 섭취해요.", points: 50 }
    ]
  },
  16: {
    week: 16,
    babyName: "아보카도 크기",
    babySize: "약 11.6cm",
    babyWeight: "약 100g",
    babyStatus: "소리를 들을 수 있는 청각 구조가 본격 성숙해져, 부모님의 목소리를 마음 깊이 들어요.",
    motherStatus: "철분제를 꼭 복용해야 하는 시기입니다. 간혹 미세한 첫 태동을 느낄 수도 있어요.",
    quote: "엄마의 심장 리듬과 아빠의 부드러운 화음이 태동을 만드는 음악이 됩니다.",
    tasks: [
      { id: "t-16-1", category: "audio", title: "클래식 태교 및 악기 연주", description: "칼림바, 피아노, 피리, 혹은 좋아하는 잔잔한 리듬을 손가락으로 쳐보세요.", points: 70 },
      { id: "t-16-2", category: "physical", title: "임산부 요가 - 고양이 자세", description: "허리 통증을 예방하고 골반을 바로잡아 주는 부드러운 고양이 이완 자세.", points: 60 },
      { id: "t-16-3", category: "mind", title: "꽃꽂이 및 정서 요양", description: "소소하게 예쁜 생화를 컵에 장식하며 밝은 꽃향기와 화사한 색채를 관찰해요.", points: 60 },
      { id: "t-16-4", category: "nutrition", title: "철분제 섭취 및 비타민 C 충전", description: "철분제는 오렌지 주스나 키위와 함께 공복에 먹어야 흡수가 빨라져요.", points: 50 }
    ]
  },
  20: {
    week: 20,
    babyName: "골든 키위 크기",
    babySize: "약 16.4cm",
    babyWeight: "약 300g",
    babyStatus: "머리카락이 보송보송 자라고, 수면 주기가 생겨 자고 깨기를 반복합니다.",
    motherStatus: "체중이 빨리 늘 수 있으므로 염분 조절에 힘쓰고 임산부 크림으로 배를 꼼꼼히 마사지하세요.",
    quote: "머리카락을 보송보송 틔운 아기가 밤마다 신나게 춤출 준비를 하고 있군요.",
    tasks: [
      { id: "t-20-1", category: "audio", title: "아빠가 전하는 다정한 편지 낭독", description: "중저음의 아빠 목소리는 양수를 통해 울림이 더 깊고 생생하게 전달돼요.", points: 80 },
      { id: "t-20-2", category: "physical", title: "골반 흔들기 순환 운동", description: "짐볼 위에 편히 앉아 엉덩이로 미세한 원을 그리며 하부 긴장을 풀어요.", points: 50 },
      { id: "t-20-3", category: "mind", title: "태교 뜨개질이나 바느질", description: "손수 손수건이나 모자를 만들며 규칙적으로 손가락을 움직여 뇌 세포를 촉진해요.", points: 80 },
      { id: "t-20-4", category: "nutrition", title: "단백질 듬뿍 보충하기", description: "아기의 뼈와 신체를 이루는 소고기나 두부, 달걀 중심의 고단백 식단을 설계해요.", points: 50 }
    ]
  },
  24: {
    week: 24,
    babyName: "옥수수 한 자루 크기",
    babySize: "약 30cm",
    babyWeight: "약 600g",
    babyStatus: "맛을 느끼는 미뢰가 발달되고, 폐 호흡을 준비하기 위한 허파 세포가 분화되고 있어요.",
    motherStatus: "임신성 당뇨 검사를 하는 주간입니다. 손발이 부을 수 있으니 나트륨을 줄이세요.",
    quote: "엄마가 맛보는 행복한 숟가락 하나가, 아기에게는 달콤한 축제가 됩니다.",
    tasks: [
      { id: "t-24-1", category: "audio", title: "풍성한 오케스트라 왈츠 음악 감상", description: "아기가 박자감을 느끼고 미적 정서를 가꿀 수 있게 리드미컬하고 밝은 왈츠를 감상해요.", points: 55 },
      { id: "t-24-2", category: "physical", title: "종아리 마사지 및 스트레칭", description: "하지 부종과 쥐방지를 막기 위해 아래에서 위로 신랑과 마사지를 주고받아요.", points: 60 },
      { id: "t-24-3", category: "mind", title: "태교 만다라 컬러링", description: "파스텔이나 색연필로 고요히 마음 정돈용 밑그림을 채우며 평온을 얻어요.", points: 60 },
      { id: "t-24-4", category: "nutrition", title: "저당질 및 잡곡 중심 식사", description: "임신성 당뇨 예방을 가꾸기 위해 흰쌀 대신 잡곡밥과 푸른 채소를 가득 섭취해요.", points: 50 }
    ]
  },
  28: {
    week: 28,
    babyName: "가지 한 줄기 크기",
    babySize: "약 37.6cm",
    babyWeight: "약 1,000g",
    babyStatus: "아기가 눈을 뜨고 감기 시작하며, 강한 불빛이 배에 비추면 빛의 방향으로 고개를 돌릴 수 있어요.",
    motherStatus: "가쁜 숨이 차오르고 배가 뭉칠 수 있으니 무리하지 마시고 매시간 틈틈이 쉬어가세요.",
    quote: "이제 아기는 눈망울을 반짝 뜨고, 차오르는 아늑한 빛을 느끼고 있어요.",
    tasks: [
      { id: "t-28-1", category: "audio", title: "자연의 소리 화음 들려주기", description: "빗소리, 지저귀는 새소리, 숲의 고요한 바람 소리를 틀고 힐링에 깊게 몰입해요.", points: 50 },
      { id: "t-28-2", category: "physical", title: "30분 평지 릴렉스 가든 워킹", description: "신체 근골격계를 단련하기 위해 공원이나 산책로를 다소 여유 있게 보행해요.", points: 60 },
      { id: "t-28-3", category: "mind", title: "'괜찮아' 심호흡 명상 5분", description: "불안해질 수 있는 분만에 대비해 깊은 들숨과 가벼운 날숨 호흡법을 길러요.", points: 50 },
      { id: "t-28-4", category: "nutrition", title: "철분 가득 간식 호두와 서리태", description: "두뇌 발달을 활발하게 촉진시키는 건강 오메가 3 견과류를 섭취해요.", points: 50 }
    ]
  },
  32: {
    week: 32,
    babyName: "멜론 한 통 크기",
    babySize: "약 42.4cm",
    babyWeight: "약 1,700g",
    babyStatus: "폐가 거의 발달하여 스스로 호흡하는 훈련을 부지런히 되감기하며 연습하고 있어요.",
    motherStatus: "갈비뼈 밑 통증이나 속쓰림이 가중될 수 있으므로 따스한 차를 마시고 음식을 조금씩 여러 번 나눠 드세요.",
    quote: "엄마 배 속이라는 작은 우주에서 호흡을 배우며 우주비행사처럼 유영하고 있답니다.",
    tasks: [
      { id: "t-32-1", category: "audio", title: "오르골 멜로디 테라피", description: "마음을 차분하게 가라앉히는 차이코프스키 모음곡 오르골 연주곡을 한 편 청취해요.", points: 50 },
      { id: "t-32-2", category: "physical", title: "하지 릴렉스 하늘자전거 10회", description: "누워서 뒤통수를 대고 하늘 자전거 페달링을 하여 부기가 찬 하체 피를 순환해요.", points: 50 },
      { id: "t-32-3", category: "mind", title: "아기용 옷이나 가재수건 세탁식", description: "태어나서 첫 세안에 사용할 오가닉 세탁 수건을 소독하고 차곡차곡 개어 장식해요.", points: 70 },
      { id: "t-32-4", category: "nutrition", title: "우유와 슬라이스 치즈", description: "태아 뼈의 마무리 무기화 합성을 돕기 위해 칼슘이 다핵화된 유제품을 보충해요.", points: 50 }
    ]
  },
  36: {
    week: 36,
    babyName: "커다란 배추 크기",
    babySize: "약 47.4cm",
    babyWeight: "약 2,600g",
    babyStatus: "피하지방이 차올라 아기의 주름도 거의 펴졌고, 온전한 신생아 모습을 자아내고 있어요.",
    motherStatus: "출산 징후가 언제든 찾아올 수 있으니 입원 및 산후조리원 가방 리스트를 확인해 두세요.",
    quote: "마지막 열매가 햇살 아래 붉게 고개 숙이듯, 아름다운 끝의 시작에 와 있습니다.",
    tasks: [
      { id: "t-36-1", category: "audio", title: "아기 환영 자장가 가사 적기", description: "나중에 태어났을 때 불러줄 수제 허밍 자장가 가사를 곱씹으며 써보세요.", points: 75 },
      { id: "t-36-2", category: "physical", title: "골반 열어주는 나비 안착 요가", description: "골반의 가동 범위를 탄력적으로 늘려 분만이 수월해지도록 나비 자세를 깊이 유지해요.", points: 60 },
      { id: "t-36-3", category: "mind", title: "10개월간의 엄마 여정 격려 일기", description: "이 무거운 생명을 품고 버텨온 훌륭한 나 자신에게 장문의 편지를 써주세요.", points: 90 },
      { id: "t-36-4", category: "nutrition", title: "고섬유질 과일과 영양 보양식", description: "막바지 변비를 가뿐히 다스리고 기력을 끌어올려 줄 해조류나 전복죽 보식을 즐겨요.", points: 50 }
    ]
  },
  40: {
    week: 40,
    babyName: "잘 익은 대왕 수박 크기",
    babySize: "약 50cm",
    babyWeight: "약 3,300g",
    babyStatus: "세상 밖으로 나갈 만반의 준비를 마치고, 엄마 골반 안쪽으로 기특하게 하강해 머리를 맞추었습니다.",
    motherStatus: "드디어 약속의 주차입니다! 언제든 진통이 오면 호흡을 유지하며 침착하게 신호에 반응해 이동하세요.",
    quote: "오랜 시간 꿈틀대며 기다려준 너에게 고마워. 곧 설레는 눈맞춤을 하자꾸나.",
    tasks: [
      { id: "t-40-1", category: "audio", title: "우리의 첫 출산 플레이리스트 준비", description: "진통을 감내할 마음의 안식을 가져올 소담스러운 연주자 음악 세트를 구성해요.", points: 60 },
      { id: "t-40-2", category: "physical", title: "짐볼 위에서 가벼운 바운스 운동", description: "태아의 원활한 골반 하강을 훌륭하게 도와 다리 골격의 길을 다정히 넓혀줘요.", points: 50 },
      { id: "t-40-3", category: "mind", title: "만남의 카운트다운 심상화", description: "'나는 자연스럽고 기쁘게 품 안에 아이를 안을 것이다'라는 명상을 진행해요.", points: 70 },
      { id: "t-40-4", category: "nutrition", title: "속을 편안히 가라앉히는 부드러운 오트밀", description: "진통 시작 전 위의 과부하를 덜어주고 열량을 유지할 가볍고 속 편한 식사를 해요.", points: 50 }
    ]
  }
};

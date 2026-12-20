import type { Id, State } from '../types'

export type CharacterPreview = {
  name: string
  role: string
  introduction: string
  clue: string
  greeting: string
  portrait?: string
  back: string
  bust?: string
}

export const characters: Record<Id, CharacterPreview> = {
  family: {
    portrait: '/images/characters/family.png',
    back: '/images/characters/family-back.png',
    bust: '/images/characters/family-bust.png',
    name: '지수 · 하린',
    role: '운전자의 가족 · 2인 동반',
    introduction: '당신의 배우자 지수와 딸 하린이다. 하린은 지상에 먼저 갔다고 믿는 친구 윤서를 만나고 싶어 한다. 두 사람은 함께 움직인다.',
    clue: '하린의 긴소매와 새 신발, 이름표가 긁힌 빈 약병.',
    greeting: '우리 먼저 태우라고는 안 할게. 그래도… 하린이 신발은 신겨 왔어.',
  },
  doctor: {
    portrait: '/images/characters/doctor.png',
    back: '/images/characters/doctor-back.png',
    bust: '/images/characters/doctor-bust.png',
    name: '서미란',
    role: '진료소 의사',
    introduction: '대피소의 진료소를 지켜 온 서미란. 치료제가 부족해 환자들의 치료 순서를 결정해 왔다. 하린이 피폭됐으며 한 차례 더 치료가 필요하다고 알려 준다.',
    clue: '접어 올린 가운, 찢긴 진료 기록, 가끔 닦는 코피.',
    greeting: '하린이는 피폭됐어요. 치료를 끝내려면 약을 한 번 더 맞아야 해요.',
  },
  mechanic: {
    portrait: '/images/characters/mechanic.png',
    back: '/images/characters/mechanic-back.png',
    bust: '/images/characters/mechanic-bust.png',
    name: '강두식',
    role: '승강기 정비공',
    introduction: '30년 동안 승강기를 고쳐 온 강두식. 손목에 아이의 머리끈을 감고 있으며 이번 운행에 자신의 기술이 필요하다고 말한다.',
    clue: '무거운 공구함, 아이 머리끈, 절단기에 묻은 새 쇳가루.',
    greeting: '이 소리 안 들리오? 나 없으면 당신 딸은 중간에서 떨어져.',
  },
  elder: {
    portrait: '/images/characters/elder.png',
    back: '/images/characters/elder-back.png',
    bust: '/images/characters/elder-bust.png',
    name: '오만수',
    role: '전직 출입 설비 기술자',
    introduction: '대피소 건설 당시 1층 출입 설비를 맡았던 오만수. 비상 통로를 아는 그는 오랜 도면을 소중하게 들고 있다.',
    clue: '옛 공사 출입증과 30년도 더 된 1층 도면.',
    greeting: '1층에 뭐가 있는지 아는 사람은 여기서 나뿐이오.',
  },
  mother: {
    portrait: '/images/characters/mother.png',
    back: '/images/characters/mother-back.png',
    bust: '/images/characters/mother-bust.png',
    name: '박은정',
    role: '세탁실 직원 · 윤서의 어머니',
    introduction: '윤서를 잃은 박은정. 세탁실에서 일하며 딸의 외투를 깨끗하게 접어 두었다. 당신의 가족을 보자 무언가를 말하려다 멈춘다.',
    clue: '깨끗하게 접은 아이 외투와 긁힌 이름표 조각.',
    greeting: '윤서가 죽을 땐 누가 정했는지도 몰랐어요. 오늘 남는 사람한테는, 왜 자기인지 직접 말해 주세요.',
  },
  criminal: {
    portrait: '/images/characters/criminal.png',
    back: '/images/characters/criminal-back.png',
    bust: '/images/characters/criminal-bust.png',
    name: '최무혁',
    role: '격리실 탈출자',
    introduction: '격리실에서 탈출한 최무혁. 하린에게 필요한 마지막 치료제를 가지고 있으며 지상까지 데려가면 약을 넘기겠다고 제안한다.',
    clue: '손목의 구속 자국, 약 주머니, 필터 일련번호가 찍힌 포장지.',
    greeting: '운전사, 나 싫지? 근데 네 딸한테 필요한 게 내 옷 속에 있어.',
  },
  yujin: {
    portrait: '/images/characters/yujin.png',
    back: '/images/characters/yujin-back.png',
    bust: '/images/characters/yujin-bust.png',
    name: '강유진',
    role: '정비공 강두식의 딸',
    introduction: '첫 피난 승강기가 떠났을 때 남겨졌던 강두식의 딸이다. 다른 사람들을 먼저 태워도 된다고 말하며 차례를 기다리고 있다.',
    clue: '첫 피난 날 닫힌 문에 관한 기억, 아버지가 지닌 자신의 머리끈.',
    greeting: '정비공 아저씨 못 봤어요? 손목에 제 머리끈 감고 다니는 사람인데.',
  },
}

export function characterOpeningLines(state: State, id: Id) {
  if (id === 'yujin' && state.aboard.includes('mechanic')) {
    return [
      { speaker: '강유진', text: '아빠, 그 머리끈 아직도 갖고 있었어?' },
      { speaker: '강두식', text: '네가 찾을까 봐.' },
      { speaker: '강유진', text: '첫 피난 날, 문 닫기 전에 나 봤잖아. 이번엔 내가 타고 싶다고 말해도 돼?' },
    ]
  }
  return [{ speaker: characters[id].name, text: characters[id].greeting }]
}

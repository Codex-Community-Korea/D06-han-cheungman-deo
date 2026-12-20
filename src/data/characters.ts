import type { Id } from '../types'

export type CharacterPreview = {
  name: string
  role: string
  clue: string
  greeting: string
  portrait?: string
  bust?: string
}

export const characters: Record<Id, CharacterPreview> = {
  family: {
    portrait: '/images/characters/family.png',
    bust: '/images/characters/family-bust.png',
    name: '지수 · 하린',
    role: '운전자의 가족 · 2인 동반',
    clue: '하린의 긴소매와 새 신발, 이름표가 긁힌 빈 약병.',
    greeting: '우리 먼저 태우라고는 안 할게. 그래도… 하린이 신발은 신겨 왔어.',
  },
  doctor: {
    portrait: '/images/characters/doctor.png',
    bust: '/images/characters/doctor-bust.png',
    name: '서미란',
    role: '진료소 의사',
    clue: '접어 올린 가운, 찢긴 진료 기록, 가끔 닦는 코피.',
    greeting: '하린이 팔, 당신한테는 아직 말 안 했죠?',
  },
  mechanic: {
    portrait: '/images/characters/mechanic.png',
    bust: '/images/characters/mechanic-bust.png',
    name: '강두식',
    role: '승강기 정비공',
    clue: '무거운 공구함, 아이 머리끈, 절단기에 묻은 새 쇳가루.',
    greeting: '이 소리 안 들리오? 나 없으면 당신 딸은 중간에서 떨어져.',
  },
  elder: {
    portrait: '/images/characters/elder.png',
    bust: '/images/characters/elder-bust.png',
    name: '오만수',
    role: '전직 출입 설비 기술자',
    clue: '옛 공사 출입증과 30년도 더 된 1층 도면.',
    greeting: '1층에 뭐가 있는지 아는 사람은 여기서 나뿐이오.',
  },
  mother: {
    portrait: '/images/characters/mother.png',
    bust: '/images/characters/mother-bust.png',
    name: '박은정',
    role: '세탁실 직원 · 윤서의 어머니',
    clue: '깨끗하게 접은 아이 외투와 긁힌 이름표 조각.',
    greeting: '따님 신발이 새것이네요. 우리 애도 하나 맞춰 뒀었는데.',
  },
  criminal: {
    portrait: '/images/characters/criminal.png',
    bust: '/images/characters/criminal-bust.png',
    name: '최무혁',
    role: '격리실 탈출자',
    clue: '손목의 구속 자국, 약 주머니, 필터 일련번호가 찍힌 포장지.',
    greeting: '운전사, 나 싫지? 근데 네 딸한테 필요한 게 내 옷 속에 있어.',
  },
}

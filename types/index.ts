export interface PlayerTrait {
  subject: string;
  value: number;
  fullMark: number;
}

export interface CareerPoint {
  year: string;
  value: number;
  clubName: string;
  clubLogo: string;
}

export interface ShotEvent {
  id: string;
  x: number;
  y: number;
  type: 'saved' | 'on_target' | 'goal';
  shotType: string;
  situation: string;
  xg: number;
}

export interface Player {
  id: string;
  slug: string;
  name: string;
  photo: string;
  clubId: string;
  clubName: string;
  clubLogo: string;
  age: number;
  nationality: string;
  nationalityFlag: string;
  position: string;
  shirtNumber: number;
  height: string;
  weight: string;
  preferredFoot: 'Kanan' | 'Kiri' | 'Keduanya';
  marketValue: string;
  marketValueNum: number;
  marketValueGrowth: string;
  contractEnd: string;
  joinedDate: string;
  stats: {
    matches: number;
    goals: number;
    assists: number;
    cleanSheets?: number;
    goalsConceded?: number;
  };
  traits: PlayerTrait[];
  careerHistory: CareerPoint[];
  shots: ShotEvent[];
}

export interface Club {
  id: string;
  slug: string;
  name: string;
  nickname: string;
  founded: number;
  city: string;
  stadium: string;
  capacity: number;
  logo: string;
  supportersGroup: string;
  countData: number;
}
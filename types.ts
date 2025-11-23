export enum TeamColor {
  Home = 'red',
  Away = 'blue',
  Neutral = 'yellow' // Ball
}

export type PlayerRole = 'GK' | 'DEF' | 'MID' | 'ATT';

export interface Player {
  id: string;
  x: number; // Percentage 0-100
  y: number; // Percentage 0-100
  team: TeamColor;
  label?: string;
  role: 'player' | 'ball';
  specificRole?: PlayerRole;
}

export interface DrawingPath {
  id: string;
  points: { x: number; y: number }[];
  color: string;
  width: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  isLoading?: boolean;
}

export interface DrillParams {
  ageGroup: string;
  topic: string;
  playersCount: string;
  duration: string;
}
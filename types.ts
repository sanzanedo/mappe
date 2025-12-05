export interface Monument {
  id: string;
  name: string;
  description: string;
  lat: number;
  lng: number;
  mapX: number; // Percentage X position on simulated map
  mapY: number; // Percentage Y position on simulated map
  icon: string;
}

export interface Message {
  role: 'user' | 'model';
  text: string;
  audioUrl?: string; // Blob URL for playback
}

export enum GameStage {
  INTRO = 'INTRO',
  MAP_VIEW = 'MAP_VIEW',
  INTERACTION = 'INTERACTION',
  VICTORY = 'VICTORY'
}

export interface GameState {
  currentStageIndex: number;
  stage: GameStage;
  score: number;
  isAudioPlaying: boolean;
}

export type TechSkill = 'Frontend' | 'Backend' | 'Data Science' | 'Mobile' | 'DevOps' | 'UI/UX';

export interface User {
  id: string;
  username: string;
  role: 'admin' | 'user';
}

export interface Update {
  id: string;
  content: string;
  timestamp: number;
}

export interface Message {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: number;
  fileInfo?: SharedFile; // Added to support file sharing in chat
}

export interface SharedFile {
  id: string;
  fileName: string;
  fileSize: string;
  senderName: string;
  timestamp: number;
  description: string;
}

export interface Participant {
  userId: string;
  username: string;
  techSkills: TechSkill[];
  confidence: number;
  teamId?: string;
}

export interface Submission {
  teamId: string;
  teamName: string;
  fileName: string;
  fileSize?: string;
  timestamp: number;
  description: string;
}

export interface Team {
  id: string;
  name: string;
  members: Participant[];
  messages: Message[];
  sharedFiles: SharedFile[];
}

export interface HackathonEvent {
  id: string;
  creatorId: string;
  name: string;
  rules: string;
  deadline: string;
  maxParticipants: number;
  teamSize: number;
  joinCode: string;
  participants: Participant[];
  teams: Team[];
  updates: Update[];
  submissions: Submission[];
  generalMessages: Message[]; // Added to store shared community chat
  winnerTeamId?: string;
  isTeamsFormed: boolean;
}

export interface AppState {
  currentUser: User | null;
  events: HackathonEvent[];
}

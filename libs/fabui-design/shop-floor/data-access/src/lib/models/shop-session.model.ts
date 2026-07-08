import { Department } from './checkpoint.model';

export interface ShopFilterPreferences {
  workshopSlug: string;
  workAreaSlug: string;
  department: Department | 'all';
  checkpointId: string; // 'all' or a checkpoint id
  searchTerm: string;
  doneWindow: 'today' | '3d' | '7d' | 'all';
}

export interface WorkerSession {
  workerId: string;
  workerName: string;
  workerInitials: string;
  startedAtIso: string;
  /** Hex color for the worker's avatar, used for visual identity in the topnav. */
  avatarColor?: string;
}

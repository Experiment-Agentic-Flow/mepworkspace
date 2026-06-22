export interface ShopFilterPreferences {
  workshopSlug: string;
  workAreaSlug: string;
  checkpointId: string;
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

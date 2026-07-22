export interface TimeTracking {
  createdDateTimeUtc: string;
  finishedDateTimeUtc: string;
  isPaused: boolean;
  pausedStartedAtDateTimeUtc: string;
  totalPausedTimeSec: number;
}

export interface Activity {
  activityId: string;
  transitionStatus: string;
  transitionStepStatus: string;
  integrationStatus: string;
  action: string;
  actionBy: string;
  actionDateTimeUtc: string;
}

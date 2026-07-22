export interface Comment {
  commentId: string;
  commentText: string;
  integrationStatus: string;
  transitionStatus: string;
  addedBy: string;
  addedDateTimeUtc: string;
  lastEditDateTimeUtc: string;
  deletedDateTimeUtc: string;
  allowActions: boolean;
}

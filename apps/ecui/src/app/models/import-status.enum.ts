export enum ImportStatus {
  /**
   * Import has not been started or status is unknown
   */
  NONE = '',
  
  /**
   * Import is currently in progress
   */
  IN_PROGRESS = 'In Progress',
  
  /**
   * Import has completed successfully
   */
  COMPLETED = 'Completed'
}

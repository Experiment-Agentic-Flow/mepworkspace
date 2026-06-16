/*
API picklist was updated (active, in-progress, completed)
We keep this hard-coded enum because some filter-related components still rely on it
This file should/will be removed once filter-related components are updated to use the picklist response
!!! Don't use it in new code!
*/

export enum ProjectStatus {
  Active = 'in-progress',
  OnHold = 'on-hold',
  Completed = 'completed',
  Planning = 'pending',
}

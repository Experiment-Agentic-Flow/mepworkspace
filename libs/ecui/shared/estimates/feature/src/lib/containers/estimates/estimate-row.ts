import {
  MEPEstimateDto,
} from '@hcworkspace/ecui/shared/estimates/data-access';

export class EstimateRow extends MEPEstimateDto {
  focused: boolean;
  loadingProjectName: boolean;
  notInvitedToProject: boolean;
  constructor() {
    super();
    this.focused = false;  
    this.loadingProjectName = false;
    this.notInvitedToProject = false;
  }
}

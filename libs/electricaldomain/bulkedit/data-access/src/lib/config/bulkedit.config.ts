import { Injectable } from '@angular/core';

@Injectable()
export class BulkEditDataAccessConfig {
  production!: boolean;
  viewProject_URI!: string;
  cableLogic_URI!: string;
  protectiveDeviceLogic_URI!: string;
  loadLogic_URI!: string;
  distributionBoardLogic_URI!: string;
}

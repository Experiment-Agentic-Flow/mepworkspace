import { Injectable } from '@angular/core';

@Injectable()
export class ControlPanelDataAccessConfig {
  production!: boolean;
  viewProject_URI!: string;
  createEvent_URI!: string;
}

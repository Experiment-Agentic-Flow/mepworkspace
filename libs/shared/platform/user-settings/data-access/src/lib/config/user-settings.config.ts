import { Injectable } from '@angular/core';

@Injectable()
export class UserSettingsConfig {
  applicationSettingsURI: string;
  applicationId: string;
  hideSucessToast: boolean; //this can be overrided from application (if needed)
  hideFailureToast: boolean; //this can be overrided from application (if needed)
}

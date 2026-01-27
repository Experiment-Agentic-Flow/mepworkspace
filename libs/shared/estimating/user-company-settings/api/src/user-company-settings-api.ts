import { Signal } from '@angular/core';
import {
  CanvasSettings,
  UserCompanySettings,
} from '@hcworkspace/shared/estimating/user-company-settings/model';
import { Observable } from 'rxjs';

export abstract class SharedUserCompanySettingsApi {
  readonly userCompanySettings$: Observable<UserCompanySettings>;
  readonly userCompanySettings: Signal<UserCompanySettings>;
  readonly canvasSettings$: Observable<CanvasSettings>;
  readonly canvasSettings: Signal<CanvasSettings>;
}

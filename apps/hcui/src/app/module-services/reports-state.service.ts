import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/hcui/shared/reports/feature';
import { environment } from '../../environments/environment';
@Injectable({
  providedIn: 'root',
})
export class ReportsStateService extends StateService {
  environmentType: string;

  constructor(
  ) {
    super();

    this.environmentType = environment.type;
  }
}

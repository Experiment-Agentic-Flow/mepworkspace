import { inject, Injectable } from '@angular/core';
import { ReportsApi } from '@hcworkspace/hcui/shared/reports/api';
import { ReportsFacade } from '../+state/reports.facade';

@Injectable({
  providedIn: 'root'
})
export class ReportsApiService implements ReportsApi {
  private reportsFacade: ReportsFacade = inject(ReportsFacade);

  setCloseoutFinalPrice(closeoutFinalPrice: number) {
    this.reportsFacade.setCloseoutFinalPrice(closeoutFinalPrice);
  }
}

import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService } from './services/toast/toast.service';

import { CookieService } from 'ngx-cookie-service';
import { SummaryCalculationsService } from './services/calculations/summary-calculations.service';

@NgModule({
  imports: [CommonModule],
  declarations: [],
  exports: [],
  providers: [ToastService, CookieService, SummaryCalculationsService],
})
export class SharedLegacyUtilsCommonModule {}

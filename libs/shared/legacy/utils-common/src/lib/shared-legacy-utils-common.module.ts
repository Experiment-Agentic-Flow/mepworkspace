import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BusyDirective } from './directives/busy.directive';

import { ToastService } from './services/toast/toast.service';

import { CookieService } from 'ngx-cookie-service';
import { SummaryCalculationsService } from './services/calculations/summary-calculations.service';

@NgModule({
  imports: [CommonModule],
  declarations: [BusyDirective],
  exports: [BusyDirective],
  providers: [ToastService, CookieService, SummaryCalculationsService],
})
export class SharedSharedLegacyUtilsCommonModule {}

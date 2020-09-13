import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BusyDirective } from './directives/busy.directive';

import { ToastService } from './services/toast/toast.service';
import { VersionComponent } from './components/version/version.component';
import { UtilsConfig } from './config/models/UtilsConfig';
import { UtilsConfigService } from './config/services/utils-config.service';

import { CookieService } from 'ngx-cookie-service';
import { FocusTrapDirective } from './directives/focus-trap.directive';

@NgModule({
  imports: [CommonModule],
  declarations: [BusyDirective, VersionComponent, FocusTrapDirective],
  exports: [BusyDirective, VersionComponent, FocusTrapDirective],
  providers:[
    ToastService,
    CookieService,
    ]
})
export class UtilsCommonModule {
  public static forRoot(config: UtilsConfig): ModuleWithProviders<UtilsCommonModule> {
    return {
      ngModule: UtilsCommonModule,
      providers: [
        {
          provide: UtilsConfigService,
          useValue: config
        }
      ]
    }
  }
}

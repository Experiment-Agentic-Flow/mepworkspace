import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BusyDirective } from './directives/busy.directive';

import { ToastService } from './services/toast/toast.service';
import { VersionComponent } from './components/version/version.component';
import { UtilsConfig } from './config/models/UtilsConfig';
import { UtilsConfigService } from './config/services/utils-config.service';

@NgModule({
  imports: [CommonModule],
  declarations: [BusyDirective, VersionComponent],
  exports:[BusyDirective, VersionComponent],
  providers:[
    ToastService,

    ]
})
export class UtilsCommonModule {
  public static forRoot(config: UtilsConfig): ModuleWithProviders {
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

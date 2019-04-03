import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BusyDirective } from './directives/busy.directive';

import { ToastService } from './services/toast/toast.service';

@NgModule({
  imports: [CommonModule],
  declarations: [BusyDirective],
  exports:[BusyDirective],
  providers:[
    ToastService
    ]
})
export class UtilsCommonModule {}

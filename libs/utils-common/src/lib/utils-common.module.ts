import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BusyDirective } from './directives/busy.directive';
import { HTTP_INTERCEPTORS } from '@angular/common/http';
import { HttpErrorInterceptor } from './interceptors/http-error.interceptor';
import { ToastService } from './services/toast/toast.service';

@NgModule({
  imports: [CommonModule],
  declarations: [BusyDirective],
  exports:[BusyDirective],
  providers:[
    ToastService,
    {
    provide: HTTP_INTERCEPTORS,
    useClass: HttpErrorInterceptor,
    multi: true
  }]
})
export class UtilsCommonModule {}

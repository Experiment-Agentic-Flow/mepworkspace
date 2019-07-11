import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ErrorHandlerComponent } from './error-handler/error-handler.component';
import { DxToastModule,DxButtonModule } from "devextreme-angular"
import {SnackbarModule} from 'ngx-snackbar';

@NgModule({
  imports: [CommonModule,DxToastModule,DxButtonModule,SnackbarModule],
  declarations: [ErrorHandlerComponent],
  exports:[ErrorHandlerComponent]
})
export class SharedErrorModule {}

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ErrorHandlerComponent } from './error-handler/error-handler.component';
import { DxToastModule } from "devextreme-angular"

@NgModule({
  imports: [CommonModule,DxToastModule],
  declarations: [ErrorHandlerComponent],
  exports:[ErrorHandlerComponent]
})
export class SharedErrorModule {}

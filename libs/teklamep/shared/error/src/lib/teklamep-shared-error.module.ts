/*!
 * Copyright (c) Trimble Inc. All rights reserved.
 */

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MessageAlertComponent } from './message-alert/message-alert.component';
import { TeklamepSharedDevextremeImportsModule } from '@hcworkspace/teklamep/shared/devextreme-imports';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { HttpClientModule } from '@angular/common/http';
import { TranslocoModule } from '@ngneat/transloco';
import { ErrorHandlerService } from './error-service/error-handler.service';

@NgModule({
  imports: [
    CommonModule,
    TeklamepSharedDevextremeImportsModule,
    NgbModule,
    HttpClientModule,
    TranslocoModule
  ],
  declarations: [MessageAlertComponent],
  providers: [ErrorHandlerService],
  exports: [MessageAlertComponent]
})
export class TeklamepSharedErrorModule {}

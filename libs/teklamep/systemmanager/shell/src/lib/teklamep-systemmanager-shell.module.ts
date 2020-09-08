/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule, ErrorHandler } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SystemManagerShellComponent } from './system-manager-shell/system-manager-shell.component';
import { UserDefinedSysPropsComponent } from './user-defined-sys-props/user-defined-sys-props.component';
import { TeklamepSharedButtonModule } from '@hcworkspace/teklamep/shared/button';
import { TeklamepSharedSingleOptionListModule } from '@hcworkspace/teklamep/shared/single-option-list';
import { TeklamepSharedWarningMessageBoxModule } from '@hcworkspace/teklamep/shared/warning-message-box';
import { ErrorHandlerService, TeklamepSharedErrorModule } from '@hcworkspace/teklamep/shared/error';
import { FormsModule } from '@angular/forms';
import { WebBrowserBridgeModule } from '@hcworkspace/teklamep/shared/web-browser-bridge';
import { TranslocoModule } from '@ngneat/transloco';
import { TeklamepSharedLoadingScreenModule } from '@hcworkspace/teklamep/shared/loading-screen';

@NgModule({
  imports: [
    CommonModule,
    TeklamepSharedButtonModule,
    TeklamepSharedSingleOptionListModule,
    FormsModule,
    WebBrowserBridgeModule,
    TranslocoModule,
    TeklamepSharedWarningMessageBoxModule,
    TeklamepSharedErrorModule,
    TeklamepSharedLoadingScreenModule
  ],
  declarations: [SystemManagerShellComponent, UserDefinedSysPropsComponent],

  providers: [ErrorHandlerService, { provide: ErrorHandler, useClass: ErrorHandlerService }],
  exports: [SystemManagerShellComponent]
})
export class TeklamepSystemmanagerShellModule {}

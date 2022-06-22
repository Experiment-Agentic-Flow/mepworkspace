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
import { WebBrowserBridgeModule } from '@mep/web-browser-bridge';
import { FormsModule } from '@angular/forms';
import { TranslocoModule } from '@ngneat/transloco';
import { TeklamepSharedLoadingScreenModule } from '@hcworkspace/teklamep/shared/loading-screen';
import { TeklamepSharedGainsightModule } from '@hcworkspace/teklamep/shared/gainsight';
import { TeklamepSharedStateModule } from '@hcworkspace/teklamep/shared/state';
import { TeklamepSharedUserInfoModule } from '@hcworkspace/teklamep/shared/user-info';
import { TeklamepSharedDataSharingModule } from '@hcworkspace/teklamep/shared/data-sharing';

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
    TeklamepSharedLoadingScreenModule,
    TeklamepSharedGainsightModule,
    TeklamepSharedStateModule,
    TeklamepSharedUserInfoModule,
    TeklamepSharedDataSharingModule
  ],
  declarations: [SystemManagerShellComponent, UserDefinedSysPropsComponent],

  providers: [ErrorHandlerService, { provide: ErrorHandler, useClass: ErrorHandlerService }],
  exports: [SystemManagerShellComponent]
})
export class TeklamepSystemmanagerShellModule {}

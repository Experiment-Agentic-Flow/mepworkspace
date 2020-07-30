/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SystemManagerShellComponent } from './system-manager-shell/system-manager-shell.component';
import { UserDefinedSysPropsComponent } from './user-defined-sys-props/user-defined-sys-props.component';
import { TeklamepSharedButtonModule } from '@hcworkspace/teklamep/shared/button';
import { TeklamepSharedSingleOptionListModule } from '@hcworkspace/teklamep/shared/single-option-list';
import { FormsModule } from '@angular/forms';
import { SysPropsActionsComponent } from './sys-props-actions/sys-props-actions.component';
import { WebBrowserBridgeModule } from '@hcworkspace/teklamep/shared/web-browser-bridge';

@NgModule({
  imports: [
    CommonModule,
    TeklamepSharedButtonModule,
    TeklamepSharedSingleOptionListModule,
    FormsModule,
    WebBrowserBridgeModule
  ],
  declarations: [SystemManagerShellComponent, UserDefinedSysPropsComponent, SysPropsActionsComponent],
  exports: [SystemManagerShellComponent]
})
export class TeklamepSystemmanagerShellModule {}

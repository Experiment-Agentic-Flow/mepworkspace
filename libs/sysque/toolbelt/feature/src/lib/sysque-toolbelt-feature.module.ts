/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SysquePopupAdDirective } from './app-shell/sysque-popup-adDirective';
import { PopupRoutingComponent } from './popup-routing/popup-routing.component';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { ConduitHangerAttributesComponent } from './components/conduit-hanger/conduit-hanger-attributes/conduit-hanger-attributes.component';

@NgModule({
  imports: [CommonModule, BrowserAnimationsModule],
  declarations: [SysquePopupAdDirective, PopupRoutingComponent, ConduitHangerAttributesComponent],
  exports: [SysquePopupAdDirective, PopupRoutingComponent, ConduitHangerAttributesComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class SysqueToolbeltFeatureModule {}

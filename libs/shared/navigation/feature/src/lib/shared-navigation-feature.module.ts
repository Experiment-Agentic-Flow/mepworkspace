import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { DxTooltipModule } from 'devextreme-angular';
import { HotkeyModule } from 'angular2-hotkeys';
import { FlexLayoutModule } from '@angular/flex-layout';

import { UserSettingsMenuComponent } from './containers/user-settings-menu/user-settings-menu.component';
import { LayoutComponent } from './containers/layout/layout.component';

@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    TranslocoModule,
    TranslocoLocaleModule.init(),
    DxTooltipModule,
    HotkeyModule.forRoot(),
    FlexLayoutModule,
  ],
  declarations: [UserSettingsMenuComponent, LayoutComponent],
  exports: [UserSettingsMenuComponent, LayoutComponent],
})
export class SharedNavigationFeatureModule { }

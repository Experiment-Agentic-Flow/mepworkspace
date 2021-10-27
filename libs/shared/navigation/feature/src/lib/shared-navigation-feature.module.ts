import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { DxTooltipModule } from 'devextreme-angular';
import { HotkeyModule } from 'angular2-hotkeys';
import { FlexLayoutModule } from '@angular/flex-layout';

import { SharedUiModule } from '@hcworkspace/shared/ui';

import { UserSettingsMenuComponent } from './containers/user-settings-menu/user-settings-menu.component';
import { LayoutComponent } from './containers/layout/layout.component';
import { TopNavigationComponent } from './containers/top-navigation/top-navigation.component';
import { LeftNavigationComponent } from './components/left-navigation/left-navigation.component';

@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    TranslocoModule,
    TranslocoLocaleModule.init(),
    DxTooltipModule,
    HotkeyModule.forRoot(),
    FlexLayoutModule,
    SharedUiModule,
  ],
  declarations: [UserSettingsMenuComponent, LayoutComponent, TopNavigationComponent, LeftNavigationComponent],
  exports: [UserSettingsMenuComponent, LayoutComponent, TopNavigationComponent, LeftNavigationComponent],
})

export class SharedNavigationFeatureModule { }

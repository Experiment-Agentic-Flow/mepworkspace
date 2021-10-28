import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { DxTooltipModule } from 'devextreme-angular';
import { HotkeyModule } from 'angular2-hotkeys';
import { FlexLayoutModule } from '@angular/flex-layout';
import { AngularSvgIconModule } from 'angular-svg-icon';

import { SharedUiModule } from '@hcworkspace/shared/ui';

import { UserSettingsMenuComponent } from './containers/user-settings-menu/user-settings-menu.component';
import { LayoutComponent } from './containers/layout/layout.component';
import { TopNavigationComponent } from './containers/top-navigation/top-navigation.component';
import { LeftNavigationComponent } from './components/left-navigation/left-navigation.component';
import { AppMenuComponent } from './components/app-menu/app-menu.component';

@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    TranslocoModule,
    TranslocoLocaleModule.init(),
    DxTooltipModule,
    HotkeyModule.forRoot(),
    FlexLayoutModule,
    AngularSvgIconModule,
    SharedUiModule,
  ],
  declarations: [UserSettingsMenuComponent, LayoutComponent, TopNavigationComponent, LeftNavigationComponent, AppMenuComponent],
  exports: [UserSettingsMenuComponent, LayoutComponent, TopNavigationComponent, LeftNavigationComponent, AppMenuComponent],
})

export class SharedNavigationFeatureModule { }

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { DxTooltipModule } from 'devextreme-angular';

import { UserSettingsMenuComponent } from './containers/user-settings-menu/user-settings-menu.component';
import { TopNavigationComponent } from './containers/top-navigation/top-navigation.component';
import { LeftNavigationComponent } from './components/left-navigation/left-navigation.component';

@NgModule({
  imports: [CommonModule, RouterModule, TranslocoModule, TranslocoLocaleModule.init(), DxTooltipModule],
  declarations: [UserSettingsMenuComponent,TopNavigationComponent, LeftNavigationComponent],
  exports: [UserSettingsMenuComponent, TopNavigationComponent, LeftNavigationComponent],
})
export class SharedNavigationFeatureModule {}

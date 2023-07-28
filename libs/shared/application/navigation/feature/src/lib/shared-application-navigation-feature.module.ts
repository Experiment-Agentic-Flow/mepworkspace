import { SharedUserInterfaceXngBreadcrumbModule } from '@hcworkspace/shared/user-interface/xng-breadcrumb';
import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { HotkeyModule } from 'angular2-hotkeys';
import { DxTooltipModule } from 'devextreme-angular';
import { AppMenuComponent } from './components/app-menu/app-menu.component';
import { GainsightHelpCenterComponent } from './components/gainsight-help-center/gainsight-help-center.component';
import { LeftNavigationComponent } from './components/left-navigation/left-navigation.component';
import { LayoutComponent } from './containers/layout/layout.component';
import { TopNavigationComponent } from './containers/top-navigation/top-navigation.component';
import { UserSettingsMenuComponent } from './containers/user-settings-menu/user-settings-menu.component';
import { XngBreadcrumbTemplateComponent } from './components/xng-breadcrumb-template/xng-breadcrumb-template.component';
import { SharedUserInterfaceMepSpinnerModule } from 'libs/shared/user-interface/mep-spinner/src/lib/shared-user-interface-mep-spinner.module';

@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    TranslocoModule,
    TranslocoLocaleModule.forRoot(),
    DxTooltipModule,
    HotkeyModule.forRoot(),
    AngularSvgIconModule.forRoot(),
    SharedLegacyUiModule,
    SharedUserInterfaceXngBreadcrumbModule,
    SharedUserInterfaceMepSpinnerModule,
  ],
  declarations: [
    LayoutComponent,
    TopNavigationComponent,
    LeftNavigationComponent,
    AppMenuComponent,
    UserSettingsMenuComponent,
    GainsightHelpCenterComponent,
    XngBreadcrumbTemplateComponent,
  ],
  exports: [
    LayoutComponent,
    TopNavigationComponent,
    LeftNavigationComponent,
    AppMenuComponent,
    UserSettingsMenuComponent,
  ],
})
export class SharedApplicationNavigationFeatureModule {}

import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ModuleWithProviders, NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedUserInterfaceXngBreadcrumbModule } from '@hcworkspace/shared/user-interface/xng-breadcrumb';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { AngularSvgIconModule, SvgLoader } from 'angular-svg-icon';
import { HotkeyModule } from 'angular2-hotkeys';
import { DxTooltipModule } from 'devextreme-angular';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { AppMenuComponent } from './components/app-menu/app-menu.component';
import { GainsightHelpCenterComponent } from './components/gainsight-help-center/gainsight-help-center.component';
import { LeftNavigationComponent } from './components/left-navigation/left-navigation.component';
import { XngBreadcrumbTemplateComponent } from './components/xng-breadcrumb-template/xng-breadcrumb-template.component';
import { LayoutComponent } from './containers/layout/layout.component';
import { TopNavigationComponent } from './containers/top-navigation/top-navigation.component';
import { UserSettingsMenuComponent } from './containers/user-settings-menu/user-settings-menu.component';

import { SvgCustomLoader } from '@hcworkspace/shared/utilities/svg-loader';
import { MobileNavigationConfig } from "./config/mobile-navigation-config";

@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    TranslocoModule,
    TranslocoLocaleModule,
    DxTooltipModule,
    HotkeyModule.forRoot(),
    AngularSvgIconModule.forRoot({
      loader: {
        provide: SvgLoader,
        useClass: SvgCustomLoader,
        deps: [HttpClient],
      },
    }),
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
export class SharedApplicationNavigationFeatureModule {

  static forRoot(config: MobileNavigationConfig): ModuleWithProviders<SharedApplicationNavigationFeatureModule> {
    return {
      ngModule: SharedApplicationNavigationFeatureModule,
      providers: [{ provide: MobileNavigationConfig, useValue: config }],
    };
  }
}

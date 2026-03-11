import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedUserInterfaceXngBreadcrumbModule } from '@hcworkspace/shared/user-interface/xng-breadcrumb';
import { TranslocoModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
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
import { AiAssistantComponent } from './components/ai-assistant/ai-assistant.component';
import { UserProfilePanelComponent } from '@hcworkspace/shared/user-profile/feature';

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
    AiAssistantComponent,
    UserProfilePanelComponent,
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

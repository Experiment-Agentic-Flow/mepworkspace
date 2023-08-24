import { featureScopeName, featureScopeLoader } from './transloco.scope';
import { TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { DxPopupModule, DxDateBoxModule, DxScrollViewModule } from 'devextreme-angular';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedLegacyUtilsCommonModule } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SharedUserInterfaceMepToolbarModule } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { NgSelectModule } from '@ng-select/ng-select';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { ManageProjectComponent } from './components/manage-project/manage-project.component';
import { ProjectsComponent } from './components/projects-grid/projects.component';
import { SelectProjectComponent } from './components/select-project/select-project.component';
import { SharedUserInterfaceMepDialogModule } from '@hcworkspace/shared/user-interface/mep-dialog';
import { MatLegacyTabsModule as MatTabsModule } from '@angular/material/legacy-tabs';
import { MatIconModule } from '@angular/material/icon';
import { MatExpansionModule } from '@angular/material/expansion';
import { SharedMepCivicAddressModule } from '@hcworkspace/shared/user-interface/mep-civic-address';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';

@NgModule({
  imports: [
    CommonModule,
    SharedLegacyUtilsCommonModule,
    SharedUserInterfaceMepGridModule,
    DxPopupModule,
    DxDateBoxModule,
    DxScrollViewModule,
    TranslocoModule,
    TranslocoLocaleModule.forRoot(),
    FormsModule,
    SharedUserInterfaceMepToolbarModule,
    ReactiveFormsModule,
    NgSelectModule,
    SharedLegacyUiModule,
    SharedUserInterfaceMepDialogModule,
    MatTabsModule,
    MatIconModule,
    MatExpansionModule,
    SharedMepCivicAddressModule,
    SharedUserInterfaceMepSpinnerModule,
  ],
  declarations: [ProjectsComponent, ManageProjectComponent, SelectProjectComponent],
  exports: [ProjectsComponent, ManageProjectComponent, SelectProjectComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: { scope: featureScopeName, loader: featureScopeLoader },
      multi: true,
    },
  ],
})
export class SharedPlatformProjectsFeatureModule {}

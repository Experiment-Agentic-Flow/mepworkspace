
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WbsComponent } from './containers/wbs/wbs.component';
import { WbsHierarchyTableComponent } from './containers/wbs-table/wbs-table.component';
import { WbsItemsContainerComponent } from './components/wbs-items-container/wbs-items-container.component';
import { WbsItemRowComponent } from './components/wbs-item-row/wbs-item-row.component';
import { WbsSettingsComponent } from './components/wbs-settings/wbs-settings.component';
import { WbsSettingsLevelComponent } from './components/wbs-settings/wbs-settings-level/wbs-settings-level.component';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { WbsCreateComponent } from './containers/wbs-create/wbs-create.component';
import { ModalUrlService } from 'libs/ecui/utils-common/src/lib/services/modal-url/modal-url-service';
import { UiCommonModule } from 'libs/ecui/ui-common/src/lib/ui-common.module';
import { UtilsCommonModule } from '@hcworkspace/ecui/utils-common';

@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    UiCommonModule,
    UtilsCommonModule,
    TranslocoModule,
    TranslocoLocaleModule
  ],
  declarations: [
    WbsComponent,
    WbsItemsContainerComponent,
    WbsItemRowComponent,
    WbsHierarchyTableComponent,
    WbsSettingsComponent,
    WbsSettingsLevelComponent,
    WbsCreateComponent
  ],
  exports: [WbsCreateComponent, WbsComponent, WbsHierarchyTableComponent]
})
export class SharedWorkBreakdownStructuresFeatureModule {
  constructor(modalUrlService: ModalUrlService) {
    modalUrlService.register(["wbs/create"]);
  }
}

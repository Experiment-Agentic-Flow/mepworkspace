import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModalUrlService } from 'libs/twine-libraries/src/lib/utils/modal-url-service';
import { WbsComponent } from './containers/wbs/wbs.component';
import { WbsItemsContainerComponent } from './components/wbs-items-container/wbs-items-container.component';
import { WbsItemRowComponent } from './components/wbs-item-row/wbs-item-row.component';
import { WbsSettingsComponent } from './components/wbs-settings/wbs-settings.component';
import { WbsSettingsLevelComponent } from './components/wbs-settings/wbs-settings-level/wbs-settings-level.component';
import { TwineCommonModule } from '@hcworkspace/twine-libraries';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { WbsCreateComponent } from './containers/wbs-create/wbs-create.component';

@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    MatIconModule,
    TwineCommonModule,
    TranslocoModule,
    TranslocoLocaleModule.init()
  ],
  declarations: [
    WbsComponent,
    WbsItemsContainerComponent,
    WbsItemRowComponent,
    WbsSettingsComponent,
    WbsSettingsLevelComponent,
    WbsCreateComponent
  ]
})
export class WorkBreakdownStructuresModule {
  constructor(modalUrlService: ModalUrlService) {
    modalUrlService.register(["libraries/costs/create", "libraries/wbs/create"]);
  }
}

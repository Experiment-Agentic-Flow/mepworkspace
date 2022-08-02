/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule, ErrorHandler } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  DxSelectBoxModule,
  DxTextBoxModule,
  DxDataGridModule,
  DxTemplateModule,
  DxLoadPanelModule,
} from 'devextreme-angular';
import { TranslocoModule } from '@ngneat/transloco';
import { StoreModule } from '@ngrx/store';

import { EffectsModule } from '@ngrx/effects';
import { reducerSolutions, reducerError } from './+state/quick-connector-shell.reducer';
import { QCEffects } from './+state/quick-connector-shell.effects';
import { SolutionService } from './solution-service/solution-service.service';
import { QuickConnectorShellComponent } from './quick-connector-shell/quick-connector-shell.component';
import { TeklamepSharedButtonsModule } from '@hcworkspace/teklamep/shared/buttons';
import { SolutionListComponent } from './solution-list/solution-list.component';
import { SolutionDetailsComponent } from './solution-details/solution-details.component';
import { ErrorHandlerService } from '@hcworkspace/teklamep/shared/error';
import { TeklamepSharedGainsightModule } from '@hcworkspace/teklamep/shared/gainsight';
import { TeklamepSharedStateModule } from '@hcworkspace/teklamep/shared/state';
import { DiscoveryService } from './discovery-service/discovery.service';
import { TeklamepSharedDataSharingModule } from '@hcworkspace/teklamep/shared/data-sharing';

@NgModule({
  imports: [
    CommonModule,
    TeklamepSharedButtonsModule,
    DxSelectBoxModule,
    DxTextBoxModule,
    DxDataGridModule,
    DxTemplateModule,
    DxLoadPanelModule,
    TeklamepSharedGainsightModule,
    TeklamepSharedStateModule,
    StoreModule.forFeature('Solutions', reducerSolutions),
    StoreModule.forFeature('Error', reducerError),
    EffectsModule.forRoot([QCEffects]),
    EffectsModule.forFeature([QCEffects]),
    TranslocoModule,
    TeklamepSharedDataSharingModule
  ],
  declarations: [QuickConnectorShellComponent, SolutionListComponent, SolutionDetailsComponent],
  exports: [QuickConnectorShellComponent],
  providers: [
    SolutionService,
    DiscoveryService,
    ErrorHandlerService,
    { provide: ErrorHandler, useClass: ErrorHandlerService },
  ],
})
export class TeklamepQuickconnectorShellModule {}

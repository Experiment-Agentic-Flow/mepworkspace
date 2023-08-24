/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule, ModuleWithProviders, Type } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { HttpClientModule } from '@angular/common/http';
import { EffectsModule } from '@ngrx/effects';
import * as fromHangers from './+state/hangers.reducer';
import { HangersInitializeEffects } from './+state/hangers-initialize.effects';
import { FooterComponent } from './components/footer/footer.component';
import { DistributionComponent } from './components/distribution/distribution.component';
import { SelectionComponent } from './components/selection/selection.component';
import { OptionsComponent } from './components/options/options.component';
import { HangersShellComponent } from './components/hangers-shell/hangers-shell.component';
import { TeklamepSharedButtonModule } from '@hcworkspace/teklamep/shared/button';
import { HangersPrepareEffects } from './+state/hangers-prepare.effects';
import { DistributionServiceClientModule } from './distribution-service-client.module';
import { HangerURLProvider } from './services/hangers-url-provider';
import { BrowserModule } from '@angular/platform-browser';
import { FormsModule ,ReactiveFormsModule} from '@angular/forms';
import { DxSelectBoxModule, DxDataGridModule, DxTreeListModule, DxFormModule, DxCheckBoxModule, DxTemplateModule, DxTextBoxModule, DxDropDownButtonModule, DxButtonModule } from 'devextreme-angular';
import { TranslocoModule } from '@ngneat/transloco';
import { MatLegacyProgressSpinnerModule as MatProgressSpinnerModule } from '@angular/material/legacy-progress-spinner';
import { HangersStatusEffects } from './+state/hangers-status.effects';
import { HangersStartEffects } from './+state/hangers-start.effects';
import { HangersApplyModelEffects } from './+state/hangers-apply-model.effects';

@NgModule({
  imports: [
    CommonModule,
    HttpClientModule,
    TeklamepSharedButtonModule,
    EffectsModule.forFeature([HangersInitializeEffects, HangersPrepareEffects, HangersStatusEffects, HangersStartEffects, HangersApplyModelEffects]),
    StoreModule.forFeature(fromHangers.HANGERS_FEATURE_KEY, fromHangers.hangersReducer),
    DistributionServiceClientModule.forRoot(HangerURLProvider),
    BrowserModule,
    DxSelectBoxModule,
    DxTextBoxModule,
    DxCheckBoxModule,
    DxDropDownButtonModule,
    DxFormModule,
    DxTemplateModule,
    TranslocoModule,
    FormsModule,
    ReactiveFormsModule,
    DxDataGridModule,
    DxTreeListModule,
    MatProgressSpinnerModule,
    DxButtonModule
  ],
  declarations: [
    FooterComponent,
    DistributionComponent,
    SelectionComponent,
    OptionsComponent,
    HangersShellComponent
  ],
  exports: [HangersShellComponent],
})
export class HangersDataAccessModule {
  static forRoot(): ModuleWithProviders<DistributionServiceClientModule> {
    return {
      ngModule: HangersDataAccessModule,
    };
  }
}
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
import { UserpreferencesComponent } from './components/userpreferences/userpreferences.component';
import { HangersShellComponent } from './components/hangers-shell/hangers-shell.component';
import { HangersPrepareConfigurator } from './prepare/hangers-prepare-config';
import { HangersPrepareResolver } from './prepare/hangers-prepare.resolver';
import { HangersProgressConfigurator } from './progress/hangers-progress-configurator';
import { HangersProgressResolver } from './progress/hangers-progress.resolver';
import { TeklamepSharedButtonModule } from '@hcworkspace/teklamep/shared/button';
import { HangersPrepareEffects } from './+state/hangers-prepare.effects';
import { DistributionServiceClientModule } from './distribution-service-client.module';
import { HangersTokenProvider } from './services/hangers-token-provider';
import { HangerURLProvider } from './services/hangers-url-provider';
import { HangersConfigServiceProvider } from './services/hangers-config-service-provider';
import { BrowserModule } from '@angular/platform-browser';
import { FormsModule ,ReactiveFormsModule} from '@angular/forms';
import { DxSelectBoxModule, DxFormModule, DxCheckBoxModule, DxTemplateModule, DxTextBoxModule, DxDropDownButtonModule } from 'devextreme-angular';
import { DxDataGridModule, DxTreeListModule} from 'devextreme-angular';
import { TranslocoModule } from '@ngneat/transloco';
import { LoadingSpinnerComponent } from './components/loading-spinner/loading-spinner.component';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { HangersStatusEffects } from './+state/hangers-status.effects';
import { HangersStartEffects } from './+state/hangers-start.effects';

@NgModule({
  imports: [
    CommonModule,
    HttpClientModule,
    TeklamepSharedButtonModule,
    EffectsModule.forFeature([HangersInitializeEffects, HangersPrepareEffects, HangersStatusEffects, HangersStartEffects]),
    StoreModule.forFeature(fromHangers.HANGERS_FEATURE_KEY, fromHangers.hangersReducer),
    DistributionServiceClientModule.forRoot(HangersTokenProvider, HangerURLProvider),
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
    // EffectsModule.forRoot([HangersInitializeEffects]), // todo
    //EffectsModule.forRoot([HangersPrepareEffects])
  ],
  declarations: [
    FooterComponent,
    DistributionComponent,
    SelectionComponent,
    OptionsComponent,
    UserpreferencesComponent,
    HangersShellComponent,
    LoadingSpinnerComponent
  ],
  exports: [HangersShellComponent],
  providers: [HangersPrepareConfigurator, HangersPrepareResolver, HangersProgressConfigurator, HangersProgressResolver],
})
export class HangersDataAccessModule {
  static forRoot(config: Type<HangersConfigServiceProvider>): ModuleWithProviders<DistributionServiceClientModule> {
    return {
      ngModule: HangersDataAccessModule,
      providers: [{ provide: HangersConfigServiceProvider, useClass: config }]
    };
  }
}
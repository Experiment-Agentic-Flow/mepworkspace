import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClientModule } from '@angular/common/http';
import * as fromBulkEdit from './+state/bulkedit.reducer';
import { BulkEditEffects } from './+state/bulkedit.effects';
import { BulkEditFacade } from './+state/bulkedit.facade';
import { BulkEditDataAccessConfig } from './config/bulkedit.config';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromBulkEdit.BULKEDIT_FEATURE_KEY, fromBulkEdit.bulkEditReducer),
    EffectsModule.forFeature([BulkEditEffects]),
    BrowserModule,
    HttpClientModule,
  ],
  providers: [BulkEditFacade],
})
export class ElectricaldomainBulkEditDataAccessModule {
  static forRoot(config: BulkEditDataAccessConfig): ModuleWithProviders<ElectricaldomainBulkEditDataAccessModule> {
    return {
      ngModule: ElectricaldomainBulkEditDataAccessModule,
      providers: [{ provide: BulkEditDataAccessConfig, useValue: config }],
    };
  }
}

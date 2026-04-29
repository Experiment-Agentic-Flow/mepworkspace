import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { ModuleWithProviders, NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { PickListEffects } from './+state/picklist.effects';
import { PickListFacade } from './+state/picklist.facade';
import * as fromPickList from './+state/picklist.reducer';
import { PickListDataAccessConfig } from './config/picklist.config';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromPickList.PICKLIST_FEATURE_KEY, fromPickList.picklistReducer),
    EffectsModule.forFeature([PickListEffects]),
    BrowserModule,
    HttpClientModule,
  ],
  providers: [PickListFacade],
})
export class FabuiPickListDataAccessModule {
  static forRoot(config: PickListDataAccessConfig): ModuleWithProviders<FabuiPickListDataAccessModule> {
    return {
      ngModule: FabuiPickListDataAccessModule,
      providers: [{ provide: PickListDataAccessConfig, useValue: config }],
    };
  }
}

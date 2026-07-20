import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import * as fromSinglelinediagram from './+state/singlelinediagram.reducer';
import { SinglelinediagramEffects } from './+state/singlelinediagram.effects';
import { SinglelinediagramFacade } from './+state/singlelinediagram.facade';
import { SingleLineDiagramDataAccessConfig } from './config/singlelinediagram.config';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClient, HttpClientModule } from '@angular/common/http';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(
      fromSinglelinediagram.SINGLELINEDIAGRAM_FEATURE_KEY,
      fromSinglelinediagram.singlelinediagramReducer
    ),
    EffectsModule.forFeature([SinglelinediagramEffects]),
    BrowserModule,
    HttpClientModule,
  ],
  providers: [SinglelinediagramFacade],
})
export class ElectricaldomainSinglelinediagramDataAccessModule {
  static forRoot(
    config: SingleLineDiagramDataAccessConfig
  ): ModuleWithProviders<ElectricaldomainSinglelinediagramDataAccessModule> {
    return {
      ngModule: ElectricaldomainSinglelinediagramDataAccessModule,
      providers: [{ provide: SingleLineDiagramDataAccessConfig, useValue: config }],
    };
  }
}

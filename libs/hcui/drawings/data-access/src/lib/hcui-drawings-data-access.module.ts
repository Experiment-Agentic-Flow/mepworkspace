import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DrawingsDataAccessConfig } from './config/drawings-data-access.config';
import { DrawingsFacade } from './+state/drawings.facade';
import { DrawingsService } from './services/drawings.service';
import { ScalesService } from './services/scales.service';
import { StoreModule } from '@ngrx/store';
import { drawingsReducer, initialState as drawingsInitialState } from './+state/drawings.reducer';
import { EffectsModule } from '@ngrx/effects';
import { DrawingsEffects } from './+state/drawings.effects';
import { AzureSignalRService } from './services/azure-signalr.service';


@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature('drawings', drawingsReducer, { initialState: drawingsInitialState }),
    EffectsModule.forFeature([DrawingsEffects]),
  ]
})
export class HcuiDrawingsDataAccessModule {
  static forRoot(config: DrawingsDataAccessConfig): ModuleWithProviders<HcuiDrawingsDataAccessModule> {
    return {
      ngModule: HcuiDrawingsDataAccessModule,
      providers: [{ provide: DrawingsDataAccessConfig, useValue: config },
      { provide: AzureSignalRService }]
    };
  }
}

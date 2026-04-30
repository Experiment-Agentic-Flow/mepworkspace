import { CommonModule } from '@angular/common';
import { ModuleWithProviders, NgModule } from '@angular/core';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { Viewer3DEffects } from './+state/viewer-3d.effects';
import { Viewer3DFacade } from './+state/viewer-3d.facade';
import * as from3dViewer from './+state/viewer-3d.reducer';
import { Viewer3DDataAccessConfig } from './config/viewer-3d.config';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(from3dViewer.BILL_OF_MATERIALS_FEATURE_KEY, from3dViewer.billOfMaterialsReducer),
    EffectsModule.forFeature([Viewer3DEffects]),
  ],
  providers: [Viewer3DFacade],
})
export class FabuiViewer3DDataAccessModule {
  static forRoot(config: Viewer3DDataAccessConfig): ModuleWithProviders<FabuiViewer3DDataAccessModule> {
    return {
      ngModule: FabuiViewer3DDataAccessModule,
      providers: [{ provide: Viewer3DDataAccessConfig, useValue: config }],
    };
  }
}

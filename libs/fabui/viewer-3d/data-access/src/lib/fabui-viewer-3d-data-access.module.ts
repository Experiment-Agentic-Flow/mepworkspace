import { CommonModule } from '@angular/common';
import { HTTP_INTERCEPTORS } from '@angular/common/http';
import { ModuleWithProviders, NgModule } from '@angular/core';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { Viewer3DEffects } from './+state/viewer-3d.effects';
import { Viewer3DFacade } from './+state/viewer-3d.facade';
import {
  VIEWER_3D_FEATURE_KEY,
  viewer3DReducer,
} from './+state/viewer-3d.reducer';
import { Viewer3DDataAccessConfig } from './config/viewer-3d.config';
import { PartSearchGetToPostInterceptor } from './services/part-search-get-to-post.interceptor';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(VIEWER_3D_FEATURE_KEY, viewer3DReducer),
    EffectsModule.forFeature([Viewer3DEffects]),
  ],
  providers: [Viewer3DFacade, { provide: HTTP_INTERCEPTORS, useClass: PartSearchGetToPostInterceptor, multi: true }],
})
export class FabuiViewer3DDataAccessModule {
  static forRoot(config: Viewer3DDataAccessConfig): ModuleWithProviders<FabuiViewer3DDataAccessModule> {
    return {
      ngModule: FabuiViewer3DDataAccessModule,
      providers: [{ provide: Viewer3DDataAccessConfig, useValue: config }],
    };
  }
}

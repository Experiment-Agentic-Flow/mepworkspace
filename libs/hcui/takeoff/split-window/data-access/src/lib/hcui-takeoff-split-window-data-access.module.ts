import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import {
  SPLIT_WINDOW_DRAWING_FEATURE_KEY,
  windowDrawingReducer,
  initialState,
} from './+state/split-window-drawing.reducer';
import { EffectsModule } from '@ngrx/effects';
import { SplitWindowDrawingBroadcastEffects } from './+state/split-window-drawing-broadcast.effects';
import { featureScopeFactory } from './transloco.scope';
import { TRANSLOCO_SCOPE } from '@jsverse/transloco';
import { SplitWindowDeleteOrchestratorEffects } from './+state/split-window-orchestration/split-window-takeoff/split-window-delete.orchestrator.effects';
import { SplitWindowTakeoffLinkUnlinkOrchestratorEffects } from './+state/split-window-orchestration/split-window-takeoff/split-window-takeoff-link-unlink.orchestrator.effects';
import { SplitWindowDrawingLinkUnlinkOrchestratorEffects } from './+state/split-window-orchestration/split-window-drawing/split-window-drawing-link-unlink.orchestrator.effects';
import { SplitWindowTakeOffOrchestratorEffects } from './+state/split-window-orchestration/split-window-takeoff/split-window-takeoff.orchestrator.effects';
import { SplitWindowDrawingTakeoffOrchestratorEffects } from './+state/split-window-orchestration/split-window-drawing/split-window-drawing-takeoff.orchestrator.effects';
import { SplitWindowUpdateOrchestratorEffects } from './+state/split-window-orchestration/split-window-update.orchestrator.effect';
import { SplitWindowDrawingUpdateOrchestratorEffects } from './+state/split-window-orchestration/split-window-drawing/split-window-drawing-update.orchestrator.effects';
import { SplitWindowTakeoffAutomaticFittingsOrchestratorEffects } from './+state/split-window-orchestration/split-window-takeoff-automatic-fittings.orchestrator.effects';
import { SplitWindowDrawingDeleteOrchestratorEffects } from './+state/split-window-orchestration/split-window-drawing/split-window-drawing-delete.orchestrator.effects';
import { SplitWindowTakeoffUpdateByScaleChangeOrchestratorEffects } from './+state/split-window-orchestration/split-window-takeoff/split-window-takeoff-update-by-scale-change.orchestrator.effects';
import { SplitWindowDrawingApi } from '@hcworkspace/hcui/takeoff/split-window/api';
import { SplitWindowDrawingApiService } from './api-services/split-window-drawing-api.services';
import { SplitWindowDrawingCommandsEffects } from './+state/consumers/consume-split-window-drawing-commands.effects';
import { SplitWindowDrawingUpdateByScaleChangeOrchestratorEffects } from './+state/split-window-orchestration/split-window-drawing/split-window-drawing-update-by-scale-change.orchestrator.effects';
@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(SPLIT_WINDOW_DRAWING_FEATURE_KEY, windowDrawingReducer, {
      initialState: initialState,
    }),
    EffectsModule.forFeature([
      SplitWindowDrawingBroadcastEffects,
      SplitWindowDeleteOrchestratorEffects,
      SplitWindowTakeoffLinkUnlinkOrchestratorEffects,
      SplitWindowDrawingLinkUnlinkOrchestratorEffects,
      SplitWindowTakeOffOrchestratorEffects,
      SplitWindowDrawingTakeoffOrchestratorEffects,
      SplitWindowUpdateOrchestratorEffects,
      SplitWindowDrawingUpdateOrchestratorEffects,
      SplitWindowTakeoffAutomaticFittingsOrchestratorEffects,
      SplitWindowDrawingDeleteOrchestratorEffects,
      SplitWindowTakeoffUpdateByScaleChangeOrchestratorEffects,
      SplitWindowDrawingUpdateByScaleChangeOrchestratorEffects,
      SplitWindowDrawingCommandsEffects
    ]),
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },    
    { provide: SplitWindowDrawingApi, useExisting: SplitWindowDrawingApiService },
  ],
})
export class HcuiTakeoffSplitWindowDataAccessModule {}

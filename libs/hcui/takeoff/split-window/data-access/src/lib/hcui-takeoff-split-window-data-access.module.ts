import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import {
  SPLIT_PRIMARY_DRAWING_FEATURE_KEY,
  primaryDrawingReducer,
  initialState,
} from './+state/split-primary-drawing.reducer';
import { EffectsModule } from '@ngrx/effects';
import { SplitPrimaryDrawingBroadcastEffects } from './+state/split-primary-drawing-broadcast.effects';
import { featureScopeFactory } from './transloco.scope';
import { TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { SplitWindowDeleteOrchestratorEffects } from './+state/split-window-orchestration/split-window-delete.orchestrator.effects';
import { SplitWindowTakeoffLinkUnlinkOrchestratorEffects } from './+state/split-window-orchestration/split-window-takeoff/split-window-takeoff-link-unlink.orchestrator.effects';
import { SplitPrimaryDrawingLinkUnlinkOrchestratorEffects } from './+state/split-window-orchestration/split-primary-drawing/split-primary-drawing-link-unlink.orchestrator.effects';
import { SplitWindowTakeOffOrchestratorEffects } from './+state/split-window-orchestration/split-window-takeoff/split-window-takeoff.orchestrator.effects';
import { SplitPrimaryDrawingTakeoffOrchestratorEffects } from './+state/split-window-orchestration/split-primary-drawing/split-primary-drawing-takeoff.orchestrator.effects';
import { SplitWindowUpdateOrchestratorEffects } from './+state/split-window-orchestration/split-window-update.orchestrator.effect';
import { SplitPrimaryDrawingUpdateOrchestratorEffects } from './+state/split-window-orchestration/split-primary-drawing/split-primary-drawing-update.orchestrator.effects';
import { SplitWindowTakeoffAutomaticFittingsOrchestratorEffects } from './+state/split-window-orchestration/split-window-takeoff-automatic-fittings.orchestrator.effects';
import { SplitWindowAuditTrailOrchestratorEffects } from './+state/split-window-orchestration/split-window-audit-trail.orchestrator.effects';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(SPLIT_PRIMARY_DRAWING_FEATURE_KEY, primaryDrawingReducer, {
      initialState: initialState,
    }),
    EffectsModule.forFeature([
      SplitPrimaryDrawingBroadcastEffects,
      SplitWindowDeleteOrchestratorEffects,
      SplitWindowTakeoffLinkUnlinkOrchestratorEffects,
      SplitPrimaryDrawingLinkUnlinkOrchestratorEffects,
      SplitWindowTakeOffOrchestratorEffects,
      SplitPrimaryDrawingTakeoffOrchestratorEffects,
      SplitWindowUpdateOrchestratorEffects,
      SplitPrimaryDrawingUpdateOrchestratorEffects,
      SplitWindowTakeoffAutomaticFittingsOrchestratorEffects,
      SplitWindowAuditTrailOrchestratorEffects,
    ]),
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class HcuiTakeoffSplitWindowDataAccessModule {}

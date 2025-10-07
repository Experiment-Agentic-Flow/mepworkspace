import { NgModule } from '@angular/core';
import { SignalREffects } from '@hcworkspace/livecount/signalr/data-access';
import { EffectsModule } from '@ngrx/effects';
import { LiveCountMessageEffects } from './+state/livecount-message.effects';

@NgModule({
  imports: [EffectsModule.forFeature([SignalREffects, LiveCountMessageEffects])],
})
export class LiveCountMessageDataAccessModule {}

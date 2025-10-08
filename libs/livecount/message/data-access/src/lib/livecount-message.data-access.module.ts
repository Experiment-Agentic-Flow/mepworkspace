import { NgModule } from '@angular/core';
import { LiveCountMessageApi } from '@hcworkspace/livecount/message/api';
import { SignalREffects } from '@hcworkspace/livecount/signalr/data-access';
import { EffectsModule } from '@ngrx/effects';
import { LiveCountMessageEffects } from './+state/livecount-message.effects';
import { LiveCountMessageApiService } from './api-services/livecount-message-api.service';

@NgModule({
  imports: [EffectsModule.forFeature([SignalREffects, LiveCountMessageEffects])],
  providers: [{ provide: LiveCountMessageApi, useExisting: LiveCountMessageApiService }],
})
export class LiveCountMessageDataAccessModule {}

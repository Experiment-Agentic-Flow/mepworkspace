import { inject, Injectable } from '@angular/core';
import { LiveCountMessageApi } from '@hcworkspace/livecount/message/api';
import { LiveCountMessageFacade } from '../+state/livecount-message.facade';

@Injectable({
  providedIn: 'root',
})
export class LiveCountMessageApiService implements LiveCountMessageApi {
  private readonly livecountMessageFacade = inject(LiveCountMessageFacade);

  readonly disconnected = this.livecountMessageFacade.disconnected;
}

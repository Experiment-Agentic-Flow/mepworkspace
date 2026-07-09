import { inject, Injectable } from '@angular/core';
import { LiveCountMessageApi } from '@hcworkspace/livecount/message/api';
import { LiveCountMessageFacade } from '../+state/livecount-message.facade';
import { LcMessageProtocolProvider } from '../lc-message.protocol';

@Injectable({
  providedIn: 'root',
})
export class LiveCountMessageApiService implements LiveCountMessageApi {
  private readonly livecountMessageFacade = inject(LiveCountMessageFacade);
  private readonly lcMessageProtocolProvider = inject(LcMessageProtocolProvider);

  readonly disconnected = this.livecountMessageFacade.disconnected;

  useWebView(): void {
    this.lcMessageProtocolProvider.webViewMessageEnabled.set(true);
  }

  setLoginStabilized(stabilized: boolean): void {
    this.livecountMessageFacade.loginStabilized.set(stabilized);
  }
}

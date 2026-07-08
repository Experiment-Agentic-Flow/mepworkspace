import { Injectable, signal } from '@angular/core';

@Injectable()
export class LiveCountMessageFacade {
  readonly disconnected = signal(false);

  /**
   * At the time of writing, LiveCount is considered un-stabilized between the time it navigates to `/login/embed` (set
   * to false) and the time it navigates to `/job` (set to true). In this window we cannot safely listen to messages.
   *
   * Defaults to true so that it's considered stable when refreshing the browser page.
   */
  readonly loginStabilized = signal(true);
}

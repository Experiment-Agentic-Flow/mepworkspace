import { Inject, Injectable } from '@angular/core';
import { CONTENT_BASE_URI } from '@hcworkspace/vendorweb3d/shared/tokens';

@Injectable({
  providedIn: 'root',
})
export class ChallengeService {
  readonly maxRetryAttempts = 3;
    
  constructor(@Inject(CONTENT_BASE_URI) private baseUri: string) {}

  getChallengeUrl(): string {
    return this.baseUri + '/challenge';
  }

  getAltchaChallenge(): Promise<string> {
    let retryAttempts = 0;

    return new Promise<string>((resolve, reject) => {
      const createWidget = () => {
        const widget = document.createElement('altcha-widget');
        widget.setAttribute('challengeurl', this.getChallengeUrl());
        widget.setAttribute('auto', 'onload');
        widget.setAttribute('floating', '');
        widget.setAttribute('hidelogo', '');
        widget.style.display = 'none';

        const cleanup = () => {
          widget.removeEventListener('statechange', onStateChange as EventListener);
          widget.remove();
        };

        const onStateChange = (event: CustomEvent) => {
          const eventState = event?.detail?.state;
          // state can be: unverified, verifying, verified, error
          switch (eventState) {
            case 'verifying':
              //this is a transient state
              break;
            case 'verified':
              resolve(event.detail.payload);
              cleanup();
              break;
            case 'unverified':
            case 'error':
              retryAttempts++;
              cleanup();
              if (retryAttempts < this.maxRetryAttempts) {
                setTimeout(() => createWidget(), 1000);
              } else {
                reject(eventState === 'error' ? event.detail.error : 'Altcha unverified');
              }
              break;
            default:
              retryAttempts++;
              cleanup();
              if (retryAttempts < this.maxRetryAttempts) {
                setTimeout(() => createWidget(), 1000);
              } else {
                reject(`Altcha unexpected event: ${eventState}`);
              }
              break;
          }
        };

        widget.addEventListener('statechange', onStateChange as EventListener);
        document.body.appendChild(widget);
      };

      createWidget();
    });
  }
}

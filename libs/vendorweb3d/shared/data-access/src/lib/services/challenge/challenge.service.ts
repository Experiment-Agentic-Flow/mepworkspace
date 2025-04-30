import { Inject, Injectable } from '@angular/core';
import { CONTENT_BASE_URI } from '@hcworkspace/vendorweb3d/shared/tokens';

@Injectable({
  providedIn: 'root',
})
export class ChallengeService {
  constructor(@Inject(CONTENT_BASE_URI) private baseUri: string) {}

  getChallengeUrl(): string {
    return this.baseUri + '/challenge';
  }
}

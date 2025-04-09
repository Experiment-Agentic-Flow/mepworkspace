import { Injectable } from '@angular/core';
import { AltchaState, DownloadScreenType } from '@hcworkspace/vendorweb3d/shared/model';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class AltchaVerificationService {
  status = new BehaviorSubject<AltchaState>(null);
  altchaStatusVisibility = new BehaviorSubject<{ isVisible: boolean; screenType: string }>({
    isVisible: false,
    screenType: '',
  });

  setStatus(status: AltchaState) {
    this.status.next(status);
  }

  setAltchaStatusVisibility(isVisible: boolean, screenType: string) {
    this.altchaStatusVisibility.next({ isVisible, screenType });
  }
}

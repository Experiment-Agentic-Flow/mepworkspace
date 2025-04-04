import { Injectable } from '@angular/core';
import { AltchaState } from '@hcworkspace/vendorweb3d/shared/model';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class AltchaVerificationService {
  status = new BehaviorSubject<AltchaState>(null);

  setStatus(status: AltchaState) {
    this.status.next(status);
  }
}

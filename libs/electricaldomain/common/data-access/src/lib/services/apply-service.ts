import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ApplyStateService {
  mouseOverApplyState = signal(false);
  applyAfterChangeState = signal(false);
}
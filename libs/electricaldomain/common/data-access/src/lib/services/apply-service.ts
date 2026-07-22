import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ApplyStateService {
  mouseOverApplyState: boolean = false;
  applyAfterChangeState: boolean = false;
}

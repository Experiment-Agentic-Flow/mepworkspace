import { Injectable } from '@angular/core';
import { of } from 'rxjs';
import { StateService } from '@hcworkspace/canvas';

@Injectable({
  providedIn: 'root',
})
export class CanvasStateService extends StateService {
  newCanvasFramework$ = of(true);
  lcFeatures$ = of(true);
  lcCopyPasteAnnotations$ = of(true);
}

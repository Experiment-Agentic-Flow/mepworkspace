import { WritableSignal } from '@angular/core';
import { SymbolPointContext } from '@hcworkspace/shared/estimating/symbol-points/model';

export abstract class SymbolPointsApi {
  activeContext: WritableSignal<SymbolPointContext>;
}

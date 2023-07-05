import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/shared/estimating/annotations/util';
import { SymbolPointRenderer } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';

@Injectable({ providedIn: 'root' })
export class SharedAnnotationsUtilStateService extends StateService {
  constructor(private symbolPointRenderer: SymbolPointRenderer) {
    super();
  }

  public cacheSymbolPoints(symbolPointIds: string[]): Promise<any> {
    return this.symbolPointRenderer.cacheSymbolPoints(symbolPointIds);
  }
}

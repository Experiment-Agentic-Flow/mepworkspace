import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MockService } from 'ng-mocks';
import { SymbolPointsFacade } from '../+state/symbol-points.facade';
import { SymbolPointsApiService } from './symbol-points-api.service';

describe('SymbolPointsApiService', () => {
  let symbolPointsFacade: SymbolPointsFacade;

  beforeEach(() => {
    symbolPointsFacade = MockService(SymbolPointsFacade, {
      activeContext: signal(null),
    });

    spyOnAllFunctions(symbolPointsFacade);

    TestBed.configureTestingModule({
      providers: [SymbolPointsApiService, { provide: SymbolPointsFacade, useValue: symbolPointsFacade }],
    });
  });

  describe('activeContext', () => {
    it('should be activeContext from SymbolPointsFacade', () => {
      const api = TestBed.inject(SymbolPointsApiService);
      expect(api.activeContext).toBe(symbolPointsFacade.activeContext);
    });
  });
});

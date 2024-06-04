import { TestBed } from '@angular/core/testing';
import { AutocountContext, AutocountContextType } from '@hcworkspace/shared/estimating/autocount/model';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { AutocountFacade } from '../+state/autocount.facade';
import { AutocountApiService } from './autocount-api.service';

describe('AutocountApiService', () => {
  let autocountFacade: AutocountFacade;

  beforeEach(() => {
    autocountFacade = MockService(AutocountFacade, {
      activeContext$: of({ type: AutocountContextType.None } as AutocountContext),
    });

    TestBed.configureTestingModule({
      providers: [AutocountApiService, { provide: AutocountFacade, useValue: autocountFacade }],
    });
  });

  describe('activeContext$', () => {
    it('should be activeContext$ from AutocountFacade', () => {
      const api = TestBed.inject(AutocountApiService);
      expect(api.activeContext$).toBe(autocountFacade.activeContext$);
    });
  });

  describe('runAIForSelectedDrawings', () => {
    it('should call runAIForSelectedDrawings on AutocountFacade', () => {
      const api = TestBed.inject(AutocountApiService);
      const estimateId = 'estimateId';
      const drawingsUrl = ['drawingsPngPath'];
      const categories = ['categories1'];

      spyOn(autocountFacade, 'runAIForSelectedDrawings');

      api.runAIForSelectedDrawings(estimateId, drawingsUrl, categories);

      expect(autocountFacade.runAIForSelectedDrawings).toHaveBeenCalledWith(estimateId, drawingsUrl, categories);
    });
  });

  describe('loadDoneAIDetectionsForEstimate', () => {
    it('should call loadDoneAIDetectionsForEstimate on AutocountFacade', () => {
      const api = TestBed.inject(AutocountApiService);
      const estimateId = 'estimateId';

      spyOn(autocountFacade, 'loadDoneAIDetectionsForEstimate');

      api.loadDoneAIDetectionsForEstimate(estimateId);

      expect(autocountFacade.loadDoneAIDetectionsForEstimate).toHaveBeenCalledWith(estimateId);
    });
  });
});

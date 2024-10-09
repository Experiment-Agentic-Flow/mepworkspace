import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { TypicalsApiService } from './typicals-api.service';
import { TypicalsFacade } from '../+state/typicals.facade';
import { of } from 'rxjs';

describe('TypicalsApiService', () => {
  let typicalsFacade: TypicalsFacade;

  beforeEach(() => {
    typicalsFacade = MockService(TypicalsFacade, {
      isTypicalSuccessfullyCreated$: of(false),
    });
    TestBed.configureTestingModule({
      providers: [TypicalsApiService, { provide: TypicalsFacade, useValue: typicalsFacade }],
    });
  });

  describe('isTypicalSuccessfullyCreated$', () => {
    it('should provide the value of isTypicalSuccessfullyCreated', () => {
      const typicalsApi = TestBed.inject(TypicalsApiService);
      expect(typicalsApi.isTypicalSuccessfullyCreated$).toBe(typicalsFacade.isTypicalSuccessfullyCreated$);
    });
  });

  describe('itemsSuccesfullyAddedToTypical$', () => {
    it('should provide the value of itemsSuccesfullyAddedToTypical', () => {
      const typicalsApi = TestBed.inject(TypicalsApiService);
      expect(typicalsApi.itemsSuccesfullyAddedToTypical$).toBe(typicalsFacade.itemsSuccesfullyAddedToTypical$);
    });
  });
});

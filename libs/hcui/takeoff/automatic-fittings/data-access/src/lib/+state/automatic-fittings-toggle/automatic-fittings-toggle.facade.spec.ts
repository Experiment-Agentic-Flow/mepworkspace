import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { AutomaticFittingsToggleFacade } from './automatic-fittings-toggle.facade';
import * as AutomaticFittingsAction from './automatic-fittings-toggle.actions';
import * as AutomaticFittingQuery from './automatic-fittings-toggle.selectors';

describe('AutomaticFittingsToggleFacade', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [AutomaticFittingsToggleFacade, provideMockStore()],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('should be created', () => {
    const subject = TestBed.inject(AutomaticFittingsToggleFacade);
    expect(subject).toBeTruthy();
  });

  describe('isFittingGenerationEnabled$', () => {
    it('should provide the fitting generation enabled flag value from state', () => {
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(AutomaticFittingQuery.getIsFittingGenerationEnabled, true);

      const subject = TestBed.inject(AutomaticFittingsToggleFacade);
      let result;
      subject.isFittingGenerationEnabled$.subscribe((isEnabled) => (result = isEnabled));

      expect(result).toEqual(true);
    });
  });

  describe('generateFittingsToggleInit', () => {
    it('should dispatch an action that the generate fittings toggle has been initialized', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(AutomaticFittingsToggleFacade);
      subject.generateFittingsToggleInit();

      expect(dispatchSpy).toHaveBeenCalledWith(AutomaticFittingsAction.generateFittingsToggleInit());
    });
  });

  describe('generateFittingsToggled', () => {
    it('should dispatch an action that the generate fittings toggle value has changed', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(AutomaticFittingsToggleFacade);
      subject.generateFittingsToggled();

      expect(dispatchSpy).toHaveBeenCalledWith(AutomaticFittingsAction.generateFittingsToggled());
    });
  });
});

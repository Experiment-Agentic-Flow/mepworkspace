import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Observable, of } from 'rxjs';
import { CurateSearchEffects } from './curate-search-effects';
import {
  getCurateSearchOptionsAction,
  getCurateSearchOptionsActionSuccess,
  searchForCurateSearchAction,
  searchForCurateSearchActionSuccess,
} from './curate-search-actions';
import { CurateSearchVm } from '../../models/curate-search-vm';
import { ResultInformation } from '../../models/result-information';
import { CurateSearchService } from '../../../../../../../../libs/sysque/toolbelt/utils/src/lib/sysque-backend/curate-search.service';

describe('CurateSearchEffects', () => {
  let actions$: Observable<any>;
  let effects: CurateSearchEffects;
  let curateSearchService: CurateSearchService;

  beforeEach(() => {
    const responses = [new ResultInformation()];
    const resp = {};
    TestBed.configureTestingModule({
      providers: [
        CurateSearchEffects,
        provideMockActions(() => actions$),
        {
          provide: CurateSearchService,
          useValue: {
            getFittingDataByQuery: jest.fn().mockReturnValue(of(responses)),
            getCurateSearchOption: jest.fn().mockReturnValue(of(resp)),
          },
        },
      ],
    });

    effects = TestBed.inject(CurateSearchEffects);
    curateSearchService = TestBed.inject(CurateSearchService);
  });

  it('should dispatch searchForCurateSearchActionSuccess when curateSearchService.getFittingDataByQuery is successful', (done) => {
    const action = searchForCurateSearchAction({ query: new CurateSearchVm(), unitType: 'Imperial' });
    const responses = [new ResultInformation()];
    const completion = searchForCurateSearchActionSuccess({
      response: responses,
      lastCurateSearchQuery: new CurateSearchVm(),
    });

    actions$ = of(action);

    effects.searchForCurateSearchAction$.subscribe((result) => {
      expect(result).toEqual(completion);
      done();
    });
  });

  it('should dispatch getCurateSearchOptionsActionSuccess when curateSearchService.getCurateSearchOption is successful', (done) => {
    const action = getCurateSearchOptionsAction();
    const response = {};
    const completion = getCurateSearchOptionsActionSuccess({ response: response });

    actions$ = of(action);

    effects.getCurateSearchOptionsAction$.subscribe((result) => {
      expect(result).toEqual(completion);
      done();
    });
  });
});

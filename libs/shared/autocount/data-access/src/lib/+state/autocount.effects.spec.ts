import { TestBed } from '@angular/core/testing';
import { SearchResult, SearchTemplate } from '@hcworkspace/shared/autocount/model';
import { ToastService } from '@hcworkspace/utils-common';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { NxModule } from '@nrwl/angular';
import { cold, hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { Observable, of } from 'rxjs';
import { AutocountService } from '../services/autocount.service';
import * as AutocountActions from './autocount.actions';
import { AutocountEffects } from './autocount.effects';

describe('AutocountEffects', () => {
  let actions$: Observable<any>;
  let autocountEffects: AutocountEffects;
  let autocountService: AutocountService;
  let toastService: ToastService;

  beforeEach(() => {
    autocountService = MockService(AutocountService);
    spyOnAllFunctions(autocountService);

    toastService = MockService(ToastService);
    spyOnAllFunctions(toastService);

    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), TranslocoTestingModule],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        AutocountEffects,
        provideMockActions(() => actions$),
        { provide: AutocountService, useValue: autocountService },
        { provide: ToastService, useValue: toastService },
      ],
    });
  });

  describe('loadSearches$', () => {
    it('should dispatch loadSearchesSuccess on success', () => {
      const data: SearchResult[] = [{ name: 'test1' } as SearchResult, { name: 'test2' } as SearchResult];
      (autocountService.getPatternResults as jasmine.Spy).and.callFake(() => {
        return of({ data });
      });
      actions$ = hot('-a-|', { a: AutocountActions.loadSearches('test-url') });

      autocountEffects = TestBed.inject(AutocountEffects);

      expect(autocountEffects.loadSearches$).toBeObservable(
        hot('-a-|', {
          a: AutocountActions.loadSearchesSuccess({
            drawingUrl: 'test-url',
            searchResults: data,
          }),
        })
      );
    });

    it('should dispatch loadSearchesFailure on error', () => {
      (autocountService.getPatternResults as jasmine.Spy).and.returnValue(cold('#', {}, 'sad thing'));
      actions$ = hot('-a', { a: AutocountActions.loadSearches('test-url') });

      autocountEffects = TestBed.inject(AutocountEffects);

      expect(autocountEffects.loadSearches$).toBeObservable(
        hot('-a', {
          a: AutocountActions.loadSearchesFailure({ error: 'sad thing' }),
        })
      );
    });
  });

  describe('createSearch$', () => {
    it('should dispatch loadSearches on success', () => {
      const template = {
        url: 'test-url',
      } as SearchTemplate;
      (autocountService.createPatternSearch as jasmine.Spy).and.callFake(() => {
        return of(true);
      });
      actions$ = hot('-a-|', { a: AutocountActions.createPatternSearch(template) });

      autocountEffects = TestBed.inject(AutocountEffects);

      expect(autocountEffects.createSearch$).toBeObservable(
        hot('-a-|', {
          a: AutocountActions.loadSearches('test-url'),
        })
      );
      expect(toastService.success).toHaveBeenCalledWith('en.autoCount.createSearchSuccess');
    });

    it('should dispatch loadSearchesFailure on error', () => {
      (autocountService.createPatternSearch as jasmine.Spy).and.returnValue(cold('#', {}, 'sad thing'));
      actions$ = hot('-a', { a: AutocountActions.createPatternSearch({} as SearchTemplate) });

      autocountEffects = TestBed.inject(AutocountEffects);

      expect(autocountEffects.createSearch$).toBeObservable(
        hot('-a', {
          a: AutocountActions.createSearchesFailure({ error: 'sad thing' }),
        })
      );
    });
  });
});

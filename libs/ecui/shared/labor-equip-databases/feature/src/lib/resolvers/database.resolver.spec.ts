import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router } from '@angular/router';
import {
  LabEqDbsFacade,
  LabEqDbsLoadError,
  LabEqDbsLoaded,
} from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { EMPTY, Observable, of } from 'rxjs';
import { DatabaseResolver } from './database.resolver';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot } from 'jasmine-marbles';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { MockService } from 'ng-mocks';
import { TranslocoTestingModule } from '@jsverse/transloco';

describe('DatabaseResolver', () => {
  let subject: DatabaseResolver;
  let actions$: Observable<any>;
  let facadeStub: LabEqDbsFacade;
  let mepToastService: MepToastService;

  beforeEach(() => {
    jest.resetAllMocks();

    facadeStub = {
      loadAllLabEqDbs: jest.fn(),
      get databasesLoaded$() {
        return EMPTY;
      },
      get databaseError$() {
        return EMPTY;
      },
      get allDatabases$() {
        return EMPTY;
      },
      get allTrades$() {
        return EMPTY;
      },
      get allRateTables$() {
        return EMPTY;
      },
      get allRateTableMembers$() {
        return EMPTY;
      },
      setSelectedDbId: jest.fn(),
      setSelectedRateTableId: jest.fn(),
      loadAllRateTableMembers: jest.fn(),
      updateRateTable: jest.fn(),
      updateRateTableMember: jest.fn(),
    } as unknown as LabEqDbsFacade;

    mepToastService = MockService(MepToastService);
    actions$ = EMPTY;

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        DatabaseResolver,
        { provide: LabEqDbsFacade, useValue: facadeStub },
        { provide: Router, useValue: { navigate: jest.fn(), getCurrentNavigation: jest.fn() } },
        provideMockActions(() => actions$),
        { provide: MepToastService, useValue: mepToastService },
      ],
    });

    subject = TestBed.inject(DatabaseResolver);
  });

  describe('component creation', () => {
    it('should be created', () => {
      // COVERAGE_ONLY
      expect(subject).toBeTruthy();
    });
  });

  describe('resolve', () => {
    it('should call loadAllLabEqDbs and emit true when databases are loaded successfully', () => {
      actions$ = hot('a', { a: LabEqDbsLoaded() });
      jest.spyOn(facadeStub, 'databasesLoaded$', 'get').mockReturnValue(of(true));

      const result$ = subject.resolve((<any>{}) as ActivatedRouteSnapshot, <any>{});

      expect(facadeStub.loadAllLabEqDbs).toHaveBeenCalledTimes(1);
      expect(result$).toBeObservable(hot('(a|)', { a: true }));
    });

    it('should show error toast and throw error when databases fail to load', () => {
      const loadError = LabEqDbsLoadError({ error: Error('error') });
      actions$ = hot('a', { a: loadError });
      const errorSpy = jest.spyOn(mepToastService, 'error').mockImplementation(() => {});

      const result$ = subject.resolve((<any>{}) as ActivatedRouteSnapshot, <any>{});
      const expected$ = hot('#', null, loadError);

      expect(result$).toBeObservable(expected$);
      expect(errorSpy).toHaveBeenCalledTimes(1);
    });
  });
});

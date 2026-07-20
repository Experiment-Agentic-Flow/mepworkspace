import { Injector, provideZoneChangeDetection, runInInjectionContext, signal } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { ViewDistributionBoard } from '@hcworkspace/electricaldomain/distributionboard/data-access';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { provideMockStore } from '@ngrx/store/testing';
import { ApplyStateService } from 'libs/electricaldomain/common/data-access/src/lib/services/apply-service';
import { GainsightHelperService } from 'libs/electricaldomain/common/data-access/src/lib/services/gainsight-helper-service';
import { ProtectivedeviceSaveService } from 'libs/electricaldomain/common/data-access/src/lib/services/protectivedevice-save-service';
import { UiConfigReaderService } from 'libs/electricaldomain/common/directives/src/lib/services/uiconfigreader.services';
import { MockService } from 'ng-mocks';
import { EMPTY, firstValueFrom, Subject } from 'rxjs';
import { DistributionBoardFacade } from '../../../../../data-access/src/lib/+state/distributionboard.facade';
import { DistributionBoardComponent } from './distributionboard.component';

describe('DistributionBoardComponent', () => {
  let component: DistributionBoardComponent;
  let fixture: ComponentFixture<DistributionBoardComponent>;
  let dbFacade: DistributionBoardFacade;
  let saveService: jest.Mocked<ProtectivedeviceSaveService>;
  let uiConfigReaderService: jest.Mocked<UiConfigReaderService>;
  let routeParamsSubject$: Subject<any>;
  let distributionBoardSubject$: Subject<any>;
  let gainsightHelperService: jest.Mocked<GainsightHelperService>;

  beforeEach(async () => {
    saveService = { emitSaveProtectionEvent: jest.fn() } as unknown as jest.Mocked<ProtectivedeviceSaveService>;

    routeParamsSubject$ = new Subject();
    distributionBoardSubject$ = new Subject();

    dbFacade = MockService(DistributionBoardFacade);
    dbFacade.distributionBoard$ = distributionBoardSubject$.asObservable();
    dbFacade.isLoaded$ = EMPTY;
    dbFacade.applying$ = EMPTY;
    dbFacade.hasDetailsValidationErrorsSignal = signal(false);
    dbFacade.hasBoardLoadingMethodValidationErrorsSignal = signal(false);
    dbFacade.isApplyEnabledSignal = signal(false);
    dbFacade.getDbOptions = jest.fn();
    dbFacade.applyDbChanges = jest.fn();

    uiConfigReaderService = {
      getUiConfig: jest.fn().mockReturnValue({ visible: true }),
      setClientConfiguration: jest.fn(),
    } as unknown as jest.Mocked<UiConfigReaderService>;

    gainsightHelperService = {
      prepareGainsightWhenAccessModeExternal: jest.fn(),
      identifyGainsightUser: jest.fn(),
    } as unknown as jest.Mocked<GainsightHelperService>;

    await TestBed.configureTestingModule({
      imports: [
        DistributionBoardComponent,
        BrowserAnimationsModule,
        RouterModule.forRoot([]),
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        { provide: DistributionBoardFacade, useValue: dbFacade },
        { provide: ProtectivedeviceSaveService, useValue: saveService },
        { provide: UiConfigReaderService, useValue: uiConfigReaderService },
        { provide: ApplyStateService, useValue: MockService(ApplyStateService) },
        { provide: GainsightHelperService, useValue: gainsightHelperService },
        {
          provide: ActivatedRoute,
          useValue: { params: routeParamsSubject$.asObservable(), snapshot: { queryParamMap: { get: () => '' } } },
        },
        provideMockStore(),
        provideZoneChangeDetection(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(DistributionBoardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    // restore the spy created with spyOn
    jest.restoreAllMocks();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should apply db changes and call emitSaveProtectionEvent', async () => {
    const injector = TestBed.inject(Injector);
    runInInjectionContext(injector, async () => {
      var spy = jest.spyOn(dbFacade, 'applyDbChanges');
      let currentDistributionBoard = await firstValueFrom(component.distributionBoard$!);
      component.saveDb(currentDistributionBoard!);

      expect(spy).toHaveBeenCalledWith(component.projectId, component.dbId, currentDistributionBoard);
      expect(saveService.emitSaveProtectionEvent).toHaveBeenCalled();
    });
  });

  it('should dispatch getDbOptions only once per route change, but again for a new route', fakeAsync(() => {
    const injector = TestBed.inject(Injector);
    runInInjectionContext(injector, () => {
      const getDbOptionsSpy = jest.spyOn(dbFacade, 'getDbOptions');

      // First route change
      routeParamsSubject$.next({ projectId: 'prjX', dbId: 'dbX' });
      tick();
      distributionBoardSubject$.next(null);
      tick();

      // Second route change (different params)
      routeParamsSubject$.next({ projectId: 'prjY', dbId: 'dbY' });
      tick();
      distributionBoardSubject$.next(null);
      tick();

      // Should dispatch once per route change
      expect(getDbOptionsSpy).toHaveBeenCalledTimes(2);
      expect(getDbOptionsSpy).toHaveBeenNthCalledWith(1, 'prjX', 'dbX');
      expect(getDbOptionsSpy).toHaveBeenNthCalledWith(2, 'prjY', 'dbY');
      expect(gainsightHelperService.prepareGainsightWhenAccessModeExternal).toHaveBeenCalledTimes(2);
    });
  }));

  it('should set distributionBoard when distributionBoard$ emits a value and route params change', fakeAsync(() => {
    const injector = TestBed.inject(Injector);
    runInInjectionContext(injector, async () => {
      const validDb: ViewDistributionBoard = { id: 'dbId' } as ViewDistributionBoard;

      // Simulates the route change
      routeParamsSubject$.next({ projectId: 'prjTest', dbId: 'dbTest' });
      tick();

      // Assert that distributionBoard is not set before emission
      let currentDistributionBoard = await firstValueFrom(component.distributionBoard$!);
      expect(currentDistributionBoard).toBeFalsy();

      // Emits the distribution board value after the route change
      distributionBoardSubject$.next(validDb);
      tick();

      expect(currentDistributionBoard).toEqual(validDb);
    });
  }));

  it('should call getDbOptions when distribution board is null', fakeAsync(() => {
    const injector = TestBed.inject(Injector);
    runInInjectionContext(injector, () => {
      routeParamsSubject$.next({ projectId: 'prjX', dbId: 'dbX' });
      tick();
      distributionBoardSubject$.next(null);
      tick();

      expect(dbFacade.getDbOptions).toHaveBeenCalledWith('prjX', 'dbX');
    });
  }));

  it('should not call getDbOptions when distribution board already exists', fakeAsync(() => {
    const injector = TestBed.inject(Injector);
    runInInjectionContext(injector, async () => {
      const validDb: ViewDistributionBoard = { id: 'dbId' } as ViewDistributionBoard;
      let currentDistributionBoard = await firstValueFrom(component.distributionBoard$);

      routeParamsSubject$.next({ projectId: 'prjX', dbId: 'dbX' });
      tick();
      distributionBoardSubject$.next(validDb);
      tick();

      expect(dbFacade.getDbOptions).not.toHaveBeenCalled();
      expect(currentDistributionBoard).toEqual(validDb);
    });
  }));

  it('should update projectId and dbId on route params change', fakeAsync(() => {
    const injector = TestBed.inject(Injector);
    runInInjectionContext(injector, () => {
      routeParamsSubject$.next({ projectId: 'newPrj', dbId: 'newDb' });
      tick();

      expect(component.projectId).toBe('newPrj');
      expect(component.dbId).toBe('newDb');
    });
  }));

  it('should handle empty string parameters by setting projectId and dbId to empty strings', fakeAsync(() => {
    const injector = TestBed.inject(Injector);
    runInInjectionContext(injector, () => {
      routeParamsSubject$.next({ projectId: '', dbId: '' });
      tick();

      expect(component.projectId).toBe('');
      expect(component.dbId).toBe('');
    });
  }));

  it('should dispatch getDbOptions with empty strings when params are empty', fakeAsync(() => {
    const injector = TestBed.inject(Injector);
    runInInjectionContext(injector, () => {
      const getDbOptionsSpy = jest.spyOn(dbFacade, 'getDbOptions');

      routeParamsSubject$.next({ projectId: '', dbId: '' });
      tick();
      distributionBoardSubject$.next(null);
      tick();

      expect(getDbOptionsSpy).toHaveBeenCalledWith('', '');
    });
  }));

  it('should handle undefined parameters by using nullish coalescing to empty strings', fakeAsync(() => {
    const injector = TestBed.inject(Injector);
    runInInjectionContext(injector, () => {
      routeParamsSubject$.next({ projectId: undefined, dbId: undefined });
      tick();

      expect(component.projectId).toBe('');
      expect(component.dbId).toBe('');
    });
  }));

  it('should call getDbOptions with empty strings when params are undefined and db is null', fakeAsync(() => {
    const injector = TestBed.inject(Injector);
    runInInjectionContext(injector, () => {
      const getDbOptionsSpy = jest.spyOn(dbFacade, 'getDbOptions');

      routeParamsSubject$.next({ projectId: undefined, dbId: undefined });
      tick();
      distributionBoardSubject$.next(null);
      tick();

      expect(getDbOptionsSpy).toHaveBeenCalledWith('', '');
    });
  }));
});

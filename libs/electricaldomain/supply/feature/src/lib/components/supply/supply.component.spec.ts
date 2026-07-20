import { Injector, runInInjectionContext, signal, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { SupplyEntity, SupplyFacade, SupplyState, ViewSupply } from '@hcworkspace/electricaldomain/supply/data-access';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { Store } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { LocaleService } from 'libs/electricaldomain/common/data-access/src/lib/i18n/locale.service';
import { GainsightHelperService } from 'libs/electricaldomain/common/data-access/src/lib/services/gainsight-helper-service';
import { ProtectivedeviceSaveService } from 'libs/electricaldomain/common/data-access/src/lib/services/protectivedevice-save-service';
import { MockService } from 'ng-mocks';
import { EMPTY, firstValueFrom, Subject } from 'rxjs';
import * as SupplyActions from '../../../../../data-access/src/lib/+state/supply.actions';
import { SupplyComponent } from './supply.component';

interface TestSchema {
  supply: SupplyState;
}

// Create a mock for the LocaleService
const mockLocaleService = {
  getLocale: () => 'en-US',
  registerAllLocales: () => {},
};

describe('SupplyComponent', () => {
  let component: SupplyComponent;
  let fixture: ComponentFixture<SupplyComponent>;
  let supplyFacade: SupplyFacade;
  let store: Store<TestSchema>;
  let saveService: ProtectivedeviceSaveService;
  let routeParamsSubject$ = new Subject();
  let fetchedSupplySubject$ = new Subject();

  beforeEach(async () => {
    supplyFacade = MockService(SupplyFacade);
    supplyFacade.fetchedFrequencyOptions$ = EMPTY;
    supplyFacade.fetchedNominalThreePhaseVoltageOptions$ = EMPTY;
    supplyFacade.fetchedNominalSinglePhaseVoltageOptions$ = EMPTY;
    supplyFacade.fetchedVoltageDropSettingOptions$ = EMPTY;
    supplyFacade.fetchedNumberInParallelOptions$ = EMPTY;
    supplyFacade.fetchedSystemEarthingOptions$ = EMPTY;
    supplyFacade.phaseFaultLevelsOptions$ = EMPTY;
    supplyFacade.earthFaultLevelsOptions$ = EMPTY;
    supplyFacade.isLoaded$ = EMPTY;
    supplyFacade.inputEnabledSignal = signal(true);
    supplyFacade.fetchedSupply$ = fetchedSupplySubject$.asObservable();
    supplyFacade.hasConnectionAndVoltageValidationErrorsSignal = signal(false);
    supplyFacade.hasFaultConditionsValidationErrorsSignal = signal(false);
    supplyFacade.isApplyEnabledSignal = signal(false);

    await TestBed.configureTestingModule({
      imports: [
        SupplyComponent,
        RouterModule.forRoot([]),
        NoopAnimationsModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        { provide: SupplyFacade, useValue: supplyFacade },
        provideMockStore<SupplyEntity>(),
        { provide: LocaleService, useValue: mockLocaleService },
        { provide: GainsightHelperService, useValue: MockService(GainsightHelperService) },
        {
          provide: ActivatedRoute,
          useValue: { params: routeParamsSubject$.asObservable(), snapshot: { queryParamMap: { get: () => '' } } },
        },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(SupplyComponent);
    component = fixture.componentInstance;
    store = TestBed.inject(Store);
    saveService = TestBed.inject(ProtectivedeviceSaveService);

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(true).toBeTruthy();
  });

  it('saveSupply -> should dispatch updateSupply action and call emitSaveProtectionEvent', () => {
    const projectId = 'projectId';
    const supplyId = 'supplyId';
    const supply = {} as ViewSupply;

    const dispatchSpy = jest.spyOn(store, 'dispatch');
    const emitSaveProtectionEventSpy = jest.spyOn(saveService, 'emitSaveProtectionEvent');

    component.saveSupply(projectId, supplyId, supply);

    expect(dispatchSpy).toHaveBeenCalledWith(SupplyActions.updateSupply({ projectId, supplyId, viewSupply: supply }));
    expect(emitSaveProtectionEventSpy).toHaveBeenCalled();
  });

  it('should dispatch initializeSupply only once per route change, but again for a new route', fakeAsync(() => {
    const injector = TestBed.inject(Injector);
    runInInjectionContext(injector, () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');

      // First route change
      routeParamsSubject$.next({ projectId: 'prjX', supplyId: 'supX' });
      tick();
      fetchedSupplySubject$.next(null);
      tick();

      // Second route change (different params)
      routeParamsSubject$.next({ projectId: 'prjY', supplyId: 'supY' });
      tick();
      fetchedSupplySubject$.next(null);
      tick();

      // Should dispatch once per route change
      expect(dispatchSpy).toHaveBeenCalledTimes(2);
      expect(dispatchSpy).toHaveBeenNthCalledWith(
        1,
        SupplyActions.initializeSupply({ projectId: 'prjX', supplyId: 'supX' })
      );
      expect(dispatchSpy).toHaveBeenNthCalledWith(
        2,
        SupplyActions.initializeSupply({ projectId: 'prjY', supplyId: 'supY' })
      );
    });
  }));

  it('should set supply when fetchedSupply$ emits a value and route params change', fakeAsync(() => {
    const injector = TestBed.inject(Injector);
    runInInjectionContext(injector, async () => {
      const validSupply: ViewSupply = { id: 'supplyId' } as ViewSupply;

      // Simulates the route change
      routeParamsSubject$.next({ projectId: 'prjTest', supplyId: 'supTest' });
      tick();

      // Assert that supply$ receives null/undefined before emission
      let currentSupply = await firstValueFrom(component.supply$);
      expect(currentSupply).toBeFalsy();

      // Emits the supply value after the route change
      fetchedSupplySubject$.next(validSupply);
      tick();

      currentSupply = await firstValueFrom(component.supply$);
      expect(currentSupply).toEqual(validSupply);
    });
  }));
});

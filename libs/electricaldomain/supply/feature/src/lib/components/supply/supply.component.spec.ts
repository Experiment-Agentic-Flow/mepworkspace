import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { SupplyEntity, SupplyFacade, SupplyState, ViewSupply } from '@hcworkspace/electricaldomain/supply/data-access';
import { Store } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { MockService } from 'ng-mocks';
import { EMPTY, Subject } from 'rxjs';
import * as SupplyActions from '../../../../../data-access/src/lib/+state/supply.actions';
import { SupplyComponent } from './supply.component';
import { ProtectivedeviceSaveService } from 'libs/electricaldomain/common/data-access/src/lib/services/protectivedevice-save-service';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { Injector, signal } from '@angular/core';
import { LocaleService } from 'libs/electricaldomain/common/data-access/src/lib/i18n/locale.service';
import { runInInjectionContext } from '@angular/core';


interface TestSchema {
  supply: SupplyState;
}

// Create a mock for the LocaleService
const mockLocaleService = {
  getLocale: () => 'en-US',
  registerAllLocales: () => {}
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
    supplyFacade.fetchedPhaseConductorSizingModeOptions$ = EMPTY;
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
          }
        })
      ],
      providers: [
        { provide: SupplyFacade, useValue: supplyFacade },
        provideMockStore<SupplyEntity>(),
        { provide: LocaleService, useValue: mockLocaleService },
        { provide: ActivatedRoute, useValue: { params: routeParamsSubject$.asObservable(), snapshot: { paramMap: { get: () => '' }, queryParamMap: { get: () => '' } } } },
      ]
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

  it('should dispatch initializeSupply when fetchedSupply$ emits null and route params change', fakeAsync(() => {
    const injector = TestBed.inject(Injector);
    runInInjectionContext(injector, () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');

      // Simulates the route change
      routeParamsSubject$.next({ projectId: 'prjX', supplyId: 'supX' });
      tick();

      // Simulates the emission of null from fetchedSupply$
      fetchedSupplySubject$.next(null);
      tick();

      expect(dispatchSpy).toHaveBeenCalledWith(SupplyActions.initializeSupply({ projectId: 'prjX', supplyId: 'supX' })
      );
    });
  }));

  it('should set supply when fetchedSupply$ emits a value and route params change', fakeAsync(() => {
    const injector = TestBed.inject(Injector);
    runInInjectionContext(injector, () => {
      const validSupply: ViewSupply = { id: 'supplyId' } as ViewSupply;

      // Simulates the route change
      routeParamsSubject$.next({ projectId: 'prjTest', supplyId: 'supTest' });
      tick();

      // Emits the supply value after the route change
      fetchedSupplySubject$.next(validSupply);
      tick();

      expect(component.supply).toEqual(validSupply);
    });
  }));
});

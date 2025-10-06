import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { RouterModule } from '@angular/router';
import { SupplyEntity, SupplyFacade, SupplyState, ViewSupply } from '@hcworkspace/electricaldomain/supply/data-access';
import { Store } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import * as SupplyActions from '../../../../../data-access/src/lib/+state/supply.actions';
import { SupplyComponent } from './supply.component';
import { ProtectivedeviceSaveService } from 'libs/electricaldomain/common/data-access/src/lib/services/protectivedevice-save-service';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { signal } from '@angular/core';
import { LocaleService } from 'libs/electricaldomain/common/data-access/src/lib/i18n/locale.service';
import { NavigationServiceAction } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { ProtectivedeviceSelectorNavigationService } from 'libs/electricaldomain/common/data-access/src/lib/services/protectivedevice-selector-navigation-service';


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
  let mockNavigationService = { } as unknown as jest.Mocked<ProtectivedeviceSelectorNavigationService>;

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
    supplyFacade.fetchedSupply$ = of({});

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
        { provide: ProtectivedeviceSelectorNavigationService, useValue: mockNavigationService },
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(SupplyComponent);
    component = fixture.componentInstance;
    store = TestBed.inject(Store);
    saveService = TestBed.inject(ProtectivedeviceSaveService);

    fixture.detectChanges();
    jest.clearAllMocks();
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

  describe.each([
    { action: NavigationServiceAction.NoAction, shouldDispatch: true },
    { action: NavigationServiceAction.Select, shouldDispatch: false },
    { action: NavigationServiceAction.Cancel, shouldDispatch: false }
  ])(
    'initializeSupply dispatch behavior for navigationService.action = $action',
    ({ action, shouldDispatch }) => {
      it(`should ${shouldDispatch ? '' : 'not '}dispatch initializeSupply when action is ${action}`, () => {
        mockNavigationService.action = action;
        const dispatchSpy = jest.spyOn(store, 'dispatch');
        component.initializeSupply('prjX', 'supX');
        if (shouldDispatch) {
          expect(dispatchSpy).toHaveBeenCalledWith(
            SupplyActions.initializeSupply({ projectId: 'prjX', supplyId: 'supX' })
          );
        } else {
          expect(dispatchSpy).not.toHaveBeenCalled();
        }
      });
    }
  );

  describe.each([
    { emitted: { id: 'supplyId' }, expected: { id: 'supplyId' }, description: 'object value' },
    { emitted: null, expected: {}, description: 'null value' },
    { emitted: undefined, expected: {}, description: 'undefined value' }
  ])(
    'initializeSupply supply assignment for fetchedSupply$ emits $description',
    ({ emitted, expected, description }) => {
      it(`should set supply to ${description}`, () => {
        supplyFacade.fetchedSupply$ = of(emitted);
        component.initializeSupply('prjTest', 'supTest');
        expect(component.supply).toEqual(expected);
      });
    }
  );
});

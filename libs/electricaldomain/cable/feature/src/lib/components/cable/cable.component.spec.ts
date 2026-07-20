import { Injector, runInInjectionContext, signal, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { CableFacade, CableState, ViewCable } from '@hcworkspace/electricaldomain/cable/data-access';
import { ProtectivedeviceFacade } from '@hcworkspace/electricaldomain/protectivedevice/data-access';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { Store, StoreModule } from '@ngrx/store';
import { ApplyStateService } from 'libs/electricaldomain/common/data-access/src/lib/services/apply-service';
import { GainsightHelperService } from 'libs/electricaldomain/common/data-access/src/lib/services/gainsight-helper-service';
import { ProtectivedeviceSaveService } from 'libs/electricaldomain/common/data-access/src/lib/services/protectivedevice-save-service';
import { UiConfigReaderService } from 'libs/electricaldomain/common/directives/src/lib/services/uiconfigreader.services';
import { MockService } from 'ng-mocks';
import { EMPTY, firstValueFrom, Subject } from 'rxjs';
import * as CableActions from '../../../../../data-access/src/lib/+state/cable.actions';
import { CableComponent } from './cable.component';

interface TestSchema {
  cable: CableState;
}

describe('CableComponent', () => {
  let component: CableComponent;
  let fixture: ComponentFixture<CableComponent>;
  let store: Store<TestSchema>;
  let saveService: jest.Mocked<ProtectivedeviceSaveService>;
  let cableFacade: CableFacade;
  let protectivedeviceFacade: ProtectivedeviceFacade;
  let uiConfigReaderService: jest.Mocked<UiConfigReaderService>;
  let gainsightHelperService: jest.Mocked<GainsightHelperService>;
  let routeParamsSubject$: Subject<any>;
  let fetchedCableSubject$: Subject<any>;

  beforeEach(async () => {
    saveService = { emitSaveProtectionEvent: jest.fn() } as unknown as jest.Mocked<ProtectivedeviceSaveService>;

    routeParamsSubject$ = new Subject();
    fetchedCableSubject$ = new Subject();

    cableFacade = MockService(CableFacade);
    cableFacade.fetchedCable$ = fetchedCableSubject$.asObservable();
    cableFacade.isLoaded$ = EMPTY;
    cableFacade.applyEnabled$ = EMPTY;
    cableFacade.hasDetailsValidationErrorsSignal = signal(false);
    cableFacade.hasConnectionValidationErrorsSignal = signal(false);
    cableFacade.hasGroupingValidationErrorsSignal = signal(false);
    cableFacade.hasCpcValidationErrorsSignal = signal(false);

    protectivedeviceFacade = MockService(ProtectivedeviceFacade);
    protectivedeviceFacade.getCombinationOptionsForConductor = jest.fn();

    uiConfigReaderService = {
      getUiConfig: jest.fn().mockReturnValue({ visible: true }),
      setClientConfiguration: jest.fn(),
    } as unknown as jest.Mocked<UiConfigReaderService>;

    gainsightHelperService = {
      prepareGainsightWhenAccessModeExternal: jest.fn(),
    } as unknown as jest.Mocked<GainsightHelperService>;

    await TestBed.configureTestingModule({
      imports: [
        StoreModule.forRoot({}),
        RouterModule.forRoot([]),
        CableComponent,
        BrowserAnimationsModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        { provide: CableFacade, useValue: cableFacade },
        { provide: ProtectivedeviceFacade, useValue: protectivedeviceFacade },
        { provide: ProtectivedeviceSaveService, useValue: saveService },
        { provide: UiConfigReaderService, useValue: uiConfigReaderService },
        { provide: GainsightHelperService, useValue: gainsightHelperService },
        { provide: ApplyStateService, useValue: MockService(ApplyStateService) },
        {
          provide: ActivatedRoute,
          useValue: { params: routeParamsSubject$.asObservable(), snapshot: { queryParamMap: { get: () => '' } } },
        },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(CableComponent);
    component = fixture.componentInstance;

    store = TestBed.inject(Store);
    jest.spyOn(store, 'dispatch');

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('saveCable -> should dispatch applyCableChanges action and call emitSaveProtectionEvent', () => {
    const projectId = 'projectId';
    const cableId = 'cableId';
    const cable = {} as ViewCable;

    component.saveCable(projectId, cableId, cable);

    expect(store.dispatch).toHaveBeenCalledWith(CableActions.applyCableChanges({ projectId, cableId, cable }));
    expect(saveService.emitSaveProtectionEvent).toHaveBeenCalled();
  });

  it('should dispatch getCableOptions only once per route change, but again for a new route', fakeAsync(() => {
    const injector = TestBed.inject(Injector);
    runInInjectionContext(injector, () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');

      // First route change
      routeParamsSubject$.next({ projectId: 'prjX', cableId: 'cblX' });
      tick();
      fetchedCableSubject$.next(null);
      tick();

      // Second route change (different params)
      routeParamsSubject$.next({ projectId: 'prjY', cableId: 'cblY' });
      tick();
      fetchedCableSubject$.next(null);
      tick();

      // Should dispatch once per route change
      expect(dispatchSpy).toHaveBeenCalledTimes(2);
      expect(dispatchSpy).toHaveBeenNthCalledWith(
        1,
        CableActions.getCableOptions({ projectId: 'prjX', cableId: 'cblX' })
      );
      expect(dispatchSpy).toHaveBeenNthCalledWith(
        2,
        CableActions.getCableOptions({ projectId: 'prjY', cableId: 'cblY' })
      );
    });
  }));

  it('should set cable when fetchedCable$ emits a value and route params change', fakeAsync(() => {
    const injector = TestBed.inject(Injector);
    runInInjectionContext(injector, async () => {
      const validCable: ViewCable = { id: 'cableId' } as ViewCable;

      // Simulates the route change
      routeParamsSubject$.next({ projectId: 'prjTest', cableId: 'cblTest' });
      tick();

      // Assert that cable is not set before emission
      let currentCable = await firstValueFrom(component.cable$);
      expect(currentCable).toBeFalsy();

      // Emits the cable value after the route change
      fetchedCableSubject$.next(validCable);
      tick();

      currentCable = await firstValueFrom(component.cable$);
      expect(currentCable).toEqual(validCable);
    });
  }));

  it('should call getCombinationOptionsForConductor when cable is null and protection is visible', fakeAsync(() => {
    const injector = TestBed.inject(Injector);
    runInInjectionContext(injector, () => {
      routeParamsSubject$.next({ projectId: 'prjX', cableId: 'cblX' });
      tick();
      fetchedCableSubject$.next(null);
      tick();

      expect(protectivedeviceFacade.getCombinationOptionsForConductor).toHaveBeenCalledWith('prjX', 'cblX');
    });
  }));

  it('should call prepareGainsightWhenAccessModeExternal when cable is null', fakeAsync(() => {
    const injector = TestBed.inject(Injector);
    runInInjectionContext(injector, () => {
      routeParamsSubject$.next({ projectId: 'prjX', cableId: 'cblX' });
      tick();
      fetchedCableSubject$.next(null);
      tick();

      expect(gainsightHelperService.prepareGainsightWhenAccessModeExternal).toHaveBeenCalled();
    });
  }));

  it('should not call getCombinationOptionsForConductor when protection is not visible', fakeAsync(() => {
    const injector = TestBed.inject(Injector);
    runInInjectionContext(injector, () => {
      uiConfigReaderService.getUiConfig = jest.fn().mockReturnValue({ visible: false });

      routeParamsSubject$.next({ projectId: 'prjX', cableId: 'cblX' });
      tick();
      fetchedCableSubject$.next(null);
      tick();

      expect(protectivedeviceFacade.getCombinationOptionsForConductor).not.toHaveBeenCalled();
    });
  }));

  it('should handle empty string parameters by setting projectId and cableId to empty strings', fakeAsync(() => {
    const injector = TestBed.inject(Injector);
    runInInjectionContext(injector, () => {
      routeParamsSubject$.next({ projectId: '', cableId: '' });
      tick();

      expect(component.projectId).toBe('');
      expect(component.cableId).toBe('');
    });
  }));

  it('should dispatch getCableOptions with empty strings when params are empty', fakeAsync(() => {
    const injector = TestBed.inject(Injector);
    runInInjectionContext(injector, () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');

      routeParamsSubject$.next({ projectId: '', cableId: '' });
      tick();
      fetchedCableSubject$.next(null);
      tick();

      expect(dispatchSpy).toHaveBeenCalledWith(CableActions.getCableOptions({ projectId: '', cableId: '' }));
    });
  }));

  it('should handle undefined parameters by using nullish coalescing to empty strings', fakeAsync(() => {
    const injector = TestBed.inject(Injector);
    runInInjectionContext(injector, () => {
      routeParamsSubject$.next({ projectId: undefined, cableId: undefined });
      tick();

      expect(component.projectId).toBe('');
      expect(component.cableId).toBe('');
    });
  }));

  it('should call getCombinationOptionsForConductor with empty strings when params are empty and protection is visible', fakeAsync(() => {
    const injector = TestBed.inject(Injector);
    runInInjectionContext(injector, () => {
      routeParamsSubject$.next({ projectId: '', cableId: '' });
      tick();
      fetchedCableSubject$.next(null);
      tick();

      expect(protectivedeviceFacade.getCombinationOptionsForConductor).toHaveBeenCalledWith('', '');
    });
  }));
});

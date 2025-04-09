import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { StateService, UserAppSettingManager } from '@hcworkspace/ecui/ui-common';
import { UserDataModelValue } from '@hcworkspace/ecui/ui-common-model';
import { EstimateCreated, EstimatesActionTypes, SelectEstimate } from '@hcworkspace/ecui/shared/estimates/data-access';
import * as LayersActions from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import * as UserSettingsActions from '@hcworkspace/shared/platform/user-settings-data-access';
import { provideMockActions } from '@ngrx/effects/testing';
import { getTestScheduler, hot } from 'jasmine-marbles';
import { EMPTY, Observable, of } from 'rxjs';
import { ROUTE_PATHS } from '../app.constants';
import { OrchestrationEffects } from './orchestration.effects';

describe('OrchestrationEffects', () => {
  let actions$: Observable<any>;

  beforeEach(() => {
    const router: Router = <any>{
      navigate() {},
    };
    const licenseFacadeStub: LicenseFacade = <any>{
      get featureFlagData$() {
        return EMPTY;
      },
    };

    const stateServiceStub = <any>{
      userSettings$: of({
        id: '1',
        value: {
          addItemsToEstimateBrowser: {
            selectedCostLibraryId: '1',
            selectedCostCenterId: '1',
            selectedWbsHierarchyId: '1',
          },
          application: { dontAskClipboardFireFox: false},
          views: { pinnedViews: [], userViews: [], defaultViewId: "" },
          itemsOrAssembliesSelections: [{ selectedCostLibraryId: '1', itemsSelected: true }],
        },
      }),
      saveUserSettings: () => {},
      updateUserSettings: () => {},
    };

    TestBed.configureTestingModule({
      providers: [
        OrchestrationEffects,
        { provide: Router, useFactory: () => router },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should be created', () => {
    const effects = TestBed.inject(OrchestrationEffects);
    expect(effects).toBeTruthy();
  });

  describe('navigateToLandingPage$', () => {
    it('should redirect to libraries when the LoadUserSettingsSuccess action is dispatched', () => {
      const router = TestBed.inject(Router);
      spyOn(router, 'navigate');
      const projectCreated: any = UserSettingsActions.LoadUserSettingsSuccess;
      projectCreated.payload = { id: 'test' };
      actions$ = hot('--a', { a: projectCreated });

      const subject = TestBed.inject(OrchestrationEffects);
      subject.navigateToLandingPage$.subscribe();
      getTestScheduler().flush();
      expect(router.navigate).toHaveBeenCalledWith([ROUTE_PATHS.ESTIMATES], { state: { waitForResolver: false } });
    });

    it('should redirect to last landing page', () => {
      const service: UserAppSettingManager = TestBed.inject(UserAppSettingManager);
      const router = TestBed.inject(Router);
      spyOn(router, 'navigate');
      const projectCreated: any = UserSettingsActions.LoadUserSettingsSuccess;
      projectCreated.payload = { id: 'test' };
      actions$ = hot('--a', { a: projectCreated });
      const serviceSpyOn = spyOn(service, 'getSettings');
      const userDataModelValue = {} as UserDataModelValue;
      userDataModelValue.selectedNavMenu = ROUTE_PATHS.LIBRARIES;
      serviceSpyOn.and.returnValue(of(userDataModelValue));
      const subject = TestBed.inject(OrchestrationEffects);
      subject.navigateToLandingPage$.subscribe();
      getTestScheduler().flush();
      expect(router.navigate).toHaveBeenCalledWith([ROUTE_PATHS.LIBRARIES]);
    });
  });

  describe('selectOrCreateEstimate$', () => {
    it(`should dispatch ${LayersActions.initializeEstimateTree} action on ${EstimatesActionTypes.SelectEstimate}`, () => {
      actions$ = hot('a', { a: new SelectEstimate('123') });
      const subject = TestBed.inject(OrchestrationEffects);
      expect(subject.selectOrCreateEstimate$).toBeObservable(hot('a', { a: LayersActions.initializeEstimateTree() }));
    });

    it(`should dispatch ${LayersActions.initializeEstimateTree} action on ${EstimatesActionTypes.EstimateCreated}`, () => {
      actions$ = hot('a', { a: new EstimateCreated(undefined) });
      const subject = TestBed.inject(OrchestrationEffects);
      expect(subject.selectOrCreateEstimate$).toBeObservable(hot('a', { a: LayersActions.initializeEstimateTree() }));
    });
  });
});

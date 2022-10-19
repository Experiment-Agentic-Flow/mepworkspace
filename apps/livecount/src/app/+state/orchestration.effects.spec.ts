import { TestBed, inject } from '@angular/core/testing';
import { OrchestrationEffects } from './orchestration.effects';
import { provideMockActions } from '@ngrx/effects/testing';
import { EMPTY, Observable, of } from 'rxjs';
import { getTestScheduler, hot } from 'jasmine-marbles';
import { LicenseActions, LicenseFacade, CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { MepAuthenticateFacade, TokenParserService } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { EstimateActions, EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { OrchestrationFacade } from './orchestration.facade';
import { ActionWithFeatureFlag } from './orchestration.reducer';
import * as OrchestrationActions from './orchestration.actions';
import * as LayersActions from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import * as SymbolPointsActions from '@hcworkspace/shared/estimating/symbol-points/data-access';
import * as StylesActions from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { SharedLayerStateService } from '../module-services/shared-layer-state.service';
import {
  ApplicationSettingsFacade,
  clearApplicationSettings,
  loadApplicationSettings,
  loadApplicationSettingsSuccess,
  saveApplicationSettingsSuccess,
  selectRegionForApplicationSettings,
  updateApplicationSettingsLoading,
} from '@hcworkspace/shared/application-settings/data-access';
import { CompanySettings } from '@hcworkspace/data-models/estimate-models';
import { MockService } from 'ng-mocks';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import {
  RefreshDrawings,
  UpdateCustomerForDrawingsOfEstimate,
  UpdateCustomerForDrawingsOfEstimateSuccess,
} from '@hcworkspace/shared/estimating/drawings/data-access';
import { AptrinsicService } from '@hcworkspace/shared/gainsight/data-access';
import { getBrowserCultureLang } from '@ngneat/transloco';
import { ApplicationSettings } from '@hcworkspace/shared/application-settings/model';

describe('Orchestration effects', () => {
  let actions$: Observable<any> = <any>{};
  let estimatesFacade: EstimatesFacade;

  beforeEach(() => {
    estimatesFacade = MockService(EstimatesFacade);

    const licenseFacadeStub: LicenseFacade = <any>{
      get featureFlagData$() {
        return EMPTY;
      },
    };

    const orchestrationFacadeStub: OrchestrationFacade = <any>{
      get actionsWithFeatureFlag$() {
        return EMPTY;
      },
    };

    const customerFacadeStub = <any>{
      get sku$() {
        return EMPTY;
      },
    };

    const appSettingsFacadeStub: ApplicationSettingsFacade = <any>{
      applicationSettings$: of(),
    };

    const aptrinsicServiceStub = {
      aptrinsicIdentify() {},
    };

    const tokenParserService = {
      decodeJwtClaims() {},
    };

    const sharedLayerStateServiceStub = <any>{
      featureLayers$: of(true),
    };

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        OrchestrationEffects,
        { provide: MepAuthenticateFacade, useValue: <any>{} },
        { provide: EstimatesFacade, useFactory: () => estimatesFacade },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        { provide: OrchestrationFacade, useFactory: () => orchestrationFacadeStub },
        { provide: SharedLayerStateService, useFactory: () => sharedLayerStateServiceStub },
        { provide: CustomerFacade, useFactory: () => customerFacadeStub },
        { provide: ApplicationSettingsFacade, useFactory: () => appSettingsFacadeStub },
        { provide: AptrinsicService, useFactory: () => aptrinsicServiceStub },
        { provide: TokenParserService, useFactory: () => tokenParserService },
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should be created', inject([OrchestrationEffects], (service: OrchestrationEffects) => {
    expect(service).toBeTruthy();
  }));

  describe('loadSettings$', () => {
    it('should dispatch LoadCompanySettings action on loadInitialFeatureFlagsSuccess', () => {
      actions$ = hot('a', { a: LicenseActions.loadInitialFeatureFlagsSuccess });
      const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);

      expect(subject.loadSettings$).toBeObservable(hot('a', { a: loadApplicationSettings() }));
    });
  });

  describe('clearCompanySettings$', () => {
    it('should dispatch ClearCompanySettings on loadLicenseSuccess action', () => {
      const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);
      actions$ = hot('a', { a: LicenseActions.loadLicenseSuccess });
      expect(subject.clearCompanySettings$).toBeObservable(hot('a', { a: clearApplicationSettings() }));
    });
  });

  describe('companySettingsLoadedOrSaved$', () => {
    it('should dispatch LoadFeatureFlagsByGroup and UpdateCompanySettingsLoading on CompanySettingsLoaded action', () => {
      const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);

      const region = 'UK';
      actions$ = hot('a', {
        a: loadApplicationSettingsSuccess({ applicationSettings: { region } as ApplicationSettings }),
      });

      expect(subject.companySettingsLoadedOrSaved$).toBeObservable(
        hot('(abc)', {
          a: OrchestrationActions.sendGainsightInfo(),
          b: LicenseActions.loadFeatureFlagsByGroup({ region }),
          c: updateApplicationSettingsLoading({ isApplicationSettingsPending: true }),
        })
      );
    });

    it('should dispatch LoadFeatureFlagsByGroup and UpdateCompanySettingsLoading on CompanySettingsSaved action', () => {
      const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);

      const region = 'UK';
      actions$ = hot('a', {
        a: saveApplicationSettingsSuccess({ applicationSettings: { region } as CompanySettings }),
      });

      expect(subject.companySettingsLoadedOrSaved$).toBeObservable(
        hot('(abc)', {
          a: OrchestrationActions.sendGainsightInfo(),
          b: LicenseActions.loadFeatureFlagsByGroup({ region }),
          c: updateApplicationSettingsLoading({ isApplicationSettingsPending: true }),
        })
      );
    });
  });

  describe('selectRegion$', () => {
    it('should dispatch navigateToRegion action on SelectRegionForCompanySettings', () => {
      const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);
      actions$ = hot('a', { a: selectRegionForApplicationSettings() });
      expect(subject.selectRegion$).toBeObservable(hot('a', { a: OrchestrationActions.navigateToRegion() }));
    });
  });

  describe('updateCompanySettingsLoading$', () => {
    it('should dispatch UpdateCompanySettingsLoading action on navigateToHome', () => {
      const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);
      actions$ = hot('a', { a: OrchestrationActions.navigateToHome });
      expect(subject.updateCompanySettingsLoading$).toBeObservable(
        hot('a', { a: updateApplicationSettingsLoading({ isApplicationSettingsPending: false }) })
      );
    });
  });

  describe('loginAndCustomerSetupDone$', () => {
    it('should dispatch navigateToHome on loginAndCustomerSetupDone action', () => {
      actions$ = hot('a', {
        a: OrchestrationActions.loginAndCustomerSetupDone(),
      });

      const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);

      expect(subject.loginAndCustomerSetupDone$).toBeObservable(
        hot('a', {
          a: OrchestrationActions.navigateToHome(),
        })
      );
    });
  });

  it('should dispatch checkNextActionWithFeatureFlag on doWorkBehindFeatureFlag action', () => {
    actions$ = hot('a', { a: OrchestrationActions.doWorkBehindFeatureFlag() });
    const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);

    expect(subject.doWorkBehindFeatureFlag$).toBeObservable(
      hot('a', { a: OrchestrationActions.checkNextActionWithFeatureFlag() })
    );
  });

  describe('handleWorkBehindFeatureFlag$', () => {
    it('should dispatch executeActionWithFeatureFlag on checkNextActionWithFeatureFlag action when an action with feature flag is not executed', () => {
      actions$ = hot('a', { a: OrchestrationActions.checkNextActionWithFeatureFlag() });

      const orchestrationFacade: OrchestrationFacade = TestBed.inject(OrchestrationFacade);
      const actionWithFeatureFlag: ActionWithFeatureFlag = {
        action: <any>{},
        flag: 'Flag',
        isExecuted: false,
      };
      spyOnProperty(orchestrationFacade, 'actionsWithFeatureFlag$').and.returnValue(of([actionWithFeatureFlag]));
      const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);

      expect(subject.handleWorkBehindFeatureFlag$).toBeObservable(
        hot('a', { a: OrchestrationActions.executeActionWithFeatureFlag({ payload: actionWithFeatureFlag }) })
      );
    });

    it('should dispatch workBehindFeatureFlagDone on checkNextActionWithFeatureFlag action when all actions with feature flag are executed', () => {
      actions$ = hot('a', { a: OrchestrationActions.checkNextActionWithFeatureFlag() });

      const orchestrationFacade: OrchestrationFacade = TestBed.inject(OrchestrationFacade);
      const actionsWithFeatureFlag: ActionWithFeatureFlag[] = [
        {
          action: <any>{},
          flag: 'Flag1',
          isExecuted: true,
        },
        {
          action: <any>{},
          flag: 'Flag2',
          isExecuted: true,
        },
      ];
      spyOnProperty(orchestrationFacade, 'actionsWithFeatureFlag$').and.returnValue(of(actionsWithFeatureFlag));
      const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);

      expect(subject.handleWorkBehindFeatureFlag$).toBeObservable(
        hot('a', { a: OrchestrationActions.workBehindFeatureFlagDone() })
      );
    });
  });

  describe('executeActionBehindFeatureFlag$', () => {
    it('should dispatch the action set on payload on executeActionWithFeatureFlag action when a flag is set to false', () => {
      const actionWithFeatureFlag: ActionWithFeatureFlag = {
        action: <any>{},
        flag: 'Test_Flag',
        isExecuted: true,
      };

      actions$ = hot('a', { a: OrchestrationActions.executeActionWithFeatureFlag({ payload: actionWithFeatureFlag }) });

      const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);

      spyOnProperty(licenseFacade, 'featureFlagData$').and.returnValue(of(<any>{ Test_Flag: true }));
      const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);

      expect(subject.executeActionBehindFeatureFlag$).toBeObservable(hot('a', { a: <any>{} }));
    });

    it('should dispatch checkNextActionWithFeatureFlag on executeActionWithFeatureFlag action when a flag is set to false', () => {
      const actionWithFeatureFlag: ActionWithFeatureFlag = {
        action: <any>{},
        flag: 'Test_Flag',
        isExecuted: false,
      };

      actions$ = hot('a', { a: OrchestrationActions.executeActionWithFeatureFlag({ payload: actionWithFeatureFlag }) });

      const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
      spyOnProperty(licenseFacade, 'featureFlagData$').and.returnValue(of(<any>{ Test_Flag: false }));

      const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);

      expect(subject.executeActionBehindFeatureFlag$).toBeObservable(
        hot('a', { a: OrchestrationActions.checkNextActionWithFeatureFlag() })
      );
    });
  });

  describe('loadSymbolPoints$', () => {
    it('should dispatch checkNextActionWithFeatureFlag on loadsymbolPointsSuccess action', () => {
      actions$ = hot('a', {
        a: SymbolPointsActions.loadSymbolPointsSuccess,
      });

      const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);

      expect(subject.loadSymbolPoints$).toBeObservable(
        hot('a', {
          a: OrchestrationActions.checkNextActionWithFeatureFlag(),
        })
      );
    });

    it('should dispatch checkNextActionWithFeatureFlag on loadSymbolPointsFailure action', () => {
      actions$ = hot('a', {
        a: SymbolPointsActions.loadSymbolPointsFailure,
      });

      const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);

      expect(subject.loadSymbolPoints$).toBeObservable(
        hot('a', {
          a: OrchestrationActions.checkNextActionWithFeatureFlag(),
        })
      );
    });
  });

  describe('loadStyles$', () => {
    it('should dispatch checkNextActionWithFeatureFlag on loadStylesSuccess action', () => {
      actions$ = hot('a', {
        a: StylesActions.loadStylesSuccess,
      });

      const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);

      expect(subject.loadStyles$).toBeObservable(
        hot('a', {
          a: OrchestrationActions.checkNextActionWithFeatureFlag(),
        })
      );
    });

    it('should dispatch checkNextActionWithFeatureFlag on loadStylesError action', () => {
      actions$ = hot('a', {
        a: StylesActions.loadStylesError,
      });

      const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);

      expect(subject.loadStyles$).toBeObservable(
        hot('a', {
          a: OrchestrationActions.checkNextActionWithFeatureFlag(),
        })
      );
    });
  });

  describe('loadSelectedSymbolPointIds$', () => {
    it('should dispatch checkNextActionWithFeatureFlag on loadSelectedSymbolPointIdsSuccess action', () => {
      actions$ = hot('a', {
        a: SymbolPointsActions.loadSelectedSymbolPointIdsSuccess,
      });

      const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);

      expect(subject.loadSelectedSymbolPointIds$).toBeObservable(
        hot('a', {
          a: OrchestrationActions.checkNextActionWithFeatureFlag(),
        })
      );
    });

    it('should dispatch checkNextActionWithFeatureFlag on loadSelectedSymbolPointIdsFailure action', () => {
      actions$ = hot('a', {
        a: SymbolPointsActions.loadSelectedSymbolPointIdsFailure,
      });

      const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);

      expect(subject.loadSelectedSymbolPointIds$).toBeObservable(
        hot('a', {
          a: OrchestrationActions.checkNextActionWithFeatureFlag(),
        })
      );
    });
  });

  describe('initializeLayersForest$', () => {
    it('should dispatch checkNextActionWithFeatureFlag on initializeLayersForestSuccess action', () => {
      actions$ = hot('a', {
        a: LayersActions.initializeLayersForestSuccess,
      });

      const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);

      expect(subject.initializeLayersForest$).toBeObservable(
        hot('a', {
          a: OrchestrationActions.checkNextActionWithFeatureFlag(),
        })
      );
    });

    it('should dispatch checkNextActionWithFeatureFlag on initializeLayersForestFailure action', () => {
      actions$ = hot('a', {
        a: LayersActions.initializeLayersForestFailure,
      });

      const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);

      expect(subject.initializeLayersForest$).toBeObservable(
        hot('a', {
          a: OrchestrationActions.checkNextActionWithFeatureFlag(),
        })
      );
    });
  });

  describe('workBehindFeatureFlagDone$', () => {
    it('should dispatch loginAndCustomerSetupDone on workBehindFeatureFlagDone action', () => {
      actions$ = hot('a', {
        a: OrchestrationActions.workBehindFeatureFlagDone(),
      });

      const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);

      expect(subject.workBehindFeatureFlagDone$).toBeObservable(
        hot('a', {
          a: OrchestrationActions.loginAndCustomerSetupDone(),
        })
      );
    });
  });

  describe('loginAndCustomerSetupDone$', () => {
    it('should dispatch navigateToHome on loginAndCustomerSetupDone action', () => {
      actions$ = hot('a', {
        a: OrchestrationActions.loginAndCustomerSetupDone(),
      });

      const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);

      expect(subject.loginAndCustomerSetupDone$).toBeObservable(
        hot('a', {
          a: OrchestrationActions.navigateToHome(),
        })
      );
    });
  });

  describe('selectOrCreateEstimate$', () => {
    it(`should dispatch ${LayersActions.initializeEstimateTree} action on ${EstimateActions.selectEstimate}`, () => {
      actions$ = hot('a', { a: EstimateActions.selectEstimate({ id: 'some-id' }) });
      const subject = TestBed.inject(OrchestrationEffects);
      expect(subject.selectOrCreateEstimate$).toBeObservable(hot('a', { a: LayersActions.initializeEstimateTree() }));
    });

    it(`should dispatch ${LayersActions.initializeEstimateTree} action on ${EstimateActions.selectNextEstimate}`, () => {
      actions$ = hot('a', { a: EstimateActions.selectNextEstimate() });
      const subject = TestBed.inject(OrchestrationEffects);
      expect(subject.selectOrCreateEstimate$).toBeObservable(hot('a', { a: LayersActions.initializeEstimateTree() }));
    });

    it(`should dispatch ${LayersActions.initializeEstimateTree} action on ${EstimateActions.createEstimateSuccess}`, () => {
      actions$ = hot('a', { a: EstimateActions.createEstimateSuccess({ estimate: <any>{} }) });
      const subject = TestBed.inject(OrchestrationEffects);
      expect(subject.selectOrCreateEstimate$).toBeObservable(hot('a', { a: LayersActions.initializeEstimateTree() }));
    });
  });

  describe('selectNextEstimate$', () => {
    it('should update customer for drawings of selected estimate', () => {
      estimatesFacade.selectedEstimate$ = of({ id: 'test-estimateId' } as Estimate);
      actions$ = hot('a', { a: EstimateActions.selectNextEstimate() });

      const subject = TestBed.inject(OrchestrationEffects);

      expect(subject.selectNextEstimate$).toBeObservable(
        hot('a', { a: new UpdateCustomerForDrawingsOfEstimate('test-estimateId') })
      );
    });
  });

  describe('updateCustomerForDrawingsOfEstimateSuccess$', () => {
    it('should refresh drawings if at least one drawing was updated for the selected estimate', () => {
      estimatesFacade.selectedEstimate$ = of({ id: 'test-estimateId' } as Estimate);
      actions$ = hot('a', { a: new UpdateCustomerForDrawingsOfEstimateSuccess('test-estimateId', 1) });

      const subject = TestBed.inject(OrchestrationEffects);

      expect(subject.updateCustomerForDrawingsOfEstimateSuccess$).toBeObservable(
        hot('a', { a: new RefreshDrawings('test-estimateId') })
      );
    });

    it('should not refresh drawings if no drawings were updated', () => {
      estimatesFacade.selectedEstimate$ = of({ id: 'test-estimateId' } as Estimate);
      actions$ = hot('a', { a: new UpdateCustomerForDrawingsOfEstimateSuccess('test-estimateId', 0) });

      const subject = TestBed.inject(OrchestrationEffects);

      expect(subject.updateCustomerForDrawingsOfEstimateSuccess$).toBeObservable(hot('-'));
    });

    it('should not refresh drawings if no estimate is selected', () => {
      estimatesFacade.selectedEstimate$ = of(null);
      actions$ = hot('a', { a: new UpdateCustomerForDrawingsOfEstimateSuccess('test-estimateId', 1) });

      const subject = TestBed.inject(OrchestrationEffects);

      expect(subject.updateCustomerForDrawingsOfEstimateSuccess$).toBeObservable(hot('-'));
    });

    it('should not refresh drawings if selected estimate is different', () => {
      estimatesFacade.selectedEstimate$ = of({ id: 'NOT-test-estimateId' } as Estimate);
      actions$ = hot('a', { a: new UpdateCustomerForDrawingsOfEstimateSuccess('test-estimateId', 1) });

      const subject = TestBed.inject(OrchestrationEffects);

      expect(subject.updateCustomerForDrawingsOfEstimateSuccess$).toBeObservable(hot('-'));
    });
  });

  describe('sendGainSightInfo', () => {
    it(`should setup the Gainsight  with customer details and set the first name and last name with values from the token
      and set isElectricalUser and isMechanicalUser based on the values in selectedIndustries`, () => {
      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      mepAuthenticateFacade.sessionToken$ = of(<any>{ uuid: 'uuid', email: 'email', name: 'name' });
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.license$ = of(<any>{ productSku: 'productSku' });
      const customerFacade = TestBed.inject(CustomerFacade);
      customerFacade.customer$ = of(<any>{ accountId: 'accountId', accountName: 'accountName', sku: 'sku' });
      const applicationSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      applicationSettingsFacade.applicationSettings$ = of(<any>{
        region: 'region',
        industry: '',
        selectedIndustries: ['Electrical', 'Mechanical'],
      });
      const aptrinsicService = TestBed.inject(AptrinsicService);
      spyOn(aptrinsicService, 'aptrinsicIdentify');
      const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);
      const tokenValue = {
        given_name: 'test',
        family_name: 'test2',
      };
      const tokenParserService = TestBed.inject(TokenParserService);
      spyOn(tokenParserService, 'decodeJwtClaims').and.returnValue(tokenValue);

      actions$ = hot('a', { a: OrchestrationActions.sendGainsightInfo() });

      subject.sendGainSightInfo$.subscribe(() => {
        expect(aptrinsicService.aptrinsicIdentify).toHaveBeenCalledWith(
          jasmine.objectContaining({
            firstName: 'test',
            lastName: 'test2',
            id: 'uuid',
            email: 'email',
            subscriptionId: 'productSku',
            RegionNameCustom: 'region',
            isElectricalUser: true,
            isMechanicalUser: true,
            BrowserLanguage: getBrowserCultureLang(),
          }),
          jasmine.objectContaining({
            id: 'accountId',
            name: 'accountName',
            Program: 'sku',
          })
        );
        getTestScheduler().flush();
      });
    });

    it(`should setup the Gainsight  with customer details and set the first name and last name with values from the token claims
    and set isElectricalUser to true and isMechanicalUser to false if selectedIndustries is set to Electrical`, () => {
      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      mepAuthenticateFacade.sessionToken$ = of(<any>{ uuid: 'uuid', email: 'email', name: 'name' });
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.license$ = of(<any>{ productSku: 'productSku' });
      const customerFacade = TestBed.inject(CustomerFacade);
      customerFacade.customer$ = of(<any>{ accountId: 'accountId', accountName: 'accountName', sku: 'sku' });
      const applicationSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      applicationSettingsFacade.applicationSettings$ = of(<any>{
        region: 'region',
        industry: '',
        selectedIndustries: ['Electrical'],
      });
      const aptrinsicService = TestBed.inject(AptrinsicService);
      spyOn(aptrinsicService, 'aptrinsicIdentify');
      const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);
      const tokenValue = {
        family_name: null,
        given_name: null,
        'http://wso2.org/claims/firstname': 'test',
        'http://wso2.org/claims/lastname': 'test2',
      };
      const tokenParserService = TestBed.inject(TokenParserService);
      spyOn(tokenParserService, 'decodeJwtClaims').and.returnValue(tokenValue);

      actions$ = hot('a', { a: OrchestrationActions.sendGainsightInfo() });

      subject.sendGainSightInfo$.subscribe(() => {
        expect(aptrinsicService.aptrinsicIdentify).toHaveBeenCalledWith(
          jasmine.objectContaining({
            firstName: 'test',
            lastName: 'test2',
            id: 'uuid',
            email: 'email',
            subscriptionId: 'productSku',
            RegionNameCustom: 'region',
            isElectricalUser: true,
            isMechanicalUser: false,
            BrowserLanguage: getBrowserCultureLang(),
          }),
          jasmine.objectContaining({
            id: 'accountId',
            name: 'accountName',
            Program: 'sku',
          })
        );
        getTestScheduler().flush();
      });
    });

    it(`should setup the Gainsight  with customer details and set the first name and last name to unknown
      and set isElectricalUser to false and isMechanicalUser to true if selectedIndustries is set to Mechanical`, () => {
      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      mepAuthenticateFacade.sessionToken$ = of(<any>{ uuid: 'uuid', email: 'email', name: 'name' });
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.license$ = of(<any>{ productSku: 'productSku' });
      const customerFacade = TestBed.inject(CustomerFacade);
      customerFacade.customer$ = of(<any>{ accountId: 'accountId', accountName: 'accountName', sku: 'sku' });
      const applicationSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      applicationSettingsFacade.applicationSettings$ = of(<any>{
        region: 'region',
        industry: '',
        selectedIndustries: ['Mechanical'],
      });
      const aptrinsicService = TestBed.inject(AptrinsicService);
      spyOn(aptrinsicService, 'aptrinsicIdentify');
      const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);
      const tokenParserService = TestBed.inject(TokenParserService);
      spyOn(tokenParserService, 'decodeJwtClaims').and.throwError('error');

      actions$ = hot('a', { a: OrchestrationActions.sendGainsightInfo() });

      subject.sendGainSightInfo$.subscribe(() => {
        expect(aptrinsicService.aptrinsicIdentify).toHaveBeenCalledWith(
          jasmine.objectContaining({
            firstName: 'unknown',
            lastName: 'unknown',
            id: 'uuid',
            email: 'email',
            subscriptionId: 'productSku',
            RegionNameCustom: 'region',
            isElectricalUser: false,
            isMechanicalUser: true,
            BrowserLanguage: getBrowserCultureLang(),
          }),
          jasmine.objectContaining({
            id: 'accountId',
            name: 'accountName',
            Program: 'sku',
          })
        );
        getTestScheduler().flush();
      });
    });
  });
});

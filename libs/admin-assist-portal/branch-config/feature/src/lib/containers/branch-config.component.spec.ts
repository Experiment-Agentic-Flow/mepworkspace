import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BranchConfigComponent } from './branch-config.component';
import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA } from '@angular/core';
import { BehaviorSubject, of, Subject } from 'rxjs';
import { StateService } from '../application-services/state.service';
import {
  CommunicationMethodEnum,
  CompanyDetail,
  DistributorErpRegistration,
  ToastMessageConfig,
  UserRoleTypeEnum,
} from '@hcworkspace/admin-assist-portal/app';
import { ActivatedRoute, Router } from '@angular/router';
import { TRANSLOCO_SCOPE, TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { AdminAssistPortalRoutes } from '@hcworkspace/admin-assist-portal/settings/admin-assist-portal-routes';
import { PricingConfiguration } from 'apps/admin-assist-portal/src/app/models/erp-registration-service/responses/pricing-configuration.model';

describe('BranchConfigComponent', () => {
  let failureSubject: Subject<any>;
  let routerStub: Partial<Router>;
  let stateServiceStub: Partial<StateService>;
  let activatedRouteStub: Partial<ActivatedRoute>;

  let component: BranchConfigComponent;
  let fixture: ComponentFixture<BranchConfigComponent>;
  let companyDetailSubject: BehaviorSubject<CompanyDetail | null>;
  let distributorErpRegistrationSubject: BehaviorSubject<DistributorErpRegistration | null>;

  let mockDetailCompany = {
    companyId: '1',
    companyBranchCode: '111',
    companyName: 'test1',
    tsoCompanyId: 1,
    tsoParentCompanyId: 111,
    companyType: 'Type1',
    cmsAccountCode: 'CMS123',
    companyLogoUrl: 'http://logo.url',
    companyWebsiteUrl: 'http://website.url',
    users: [],
  } as CompanyDetail;

  let mockDistributorErpRegistration = {
    id: '1',
    companyCode: 'COMP123',
    distributorId: 'DIST123',
    pricingConfiguration: {
      priceListId: 'PL1',
      currencyCode: 'USD',
      distributorUrl: 'http://distributor.url',
      erpSystem: 'ERP1',
      pricingEnabled: true,
      pricingErpCode: 'PRC123',
      pricingSource: 'Source1',
    } as PricingConfiguration,
  } as DistributorErpRegistration;

  routerStub = {
    navigate: jest.fn(),
  } as Partial<Router>;

  beforeEach(() => {
    failureSubject = new Subject();
    companyDetailSubject = new BehaviorSubject<CompanyDetail | null>(null);
    distributorErpRegistrationSubject = new BehaviorSubject<DistributorErpRegistration | null>(null);
    stateServiceStub = {
      showSpinner: jest.fn(),
      hideSpinner: jest.fn(),
      getCompanyDetail: jest.fn(),
      showToastMessage: jest.fn(),
      getDistributorErpRegistration: jest.fn(),
      companyDetail$: companyDetailSubject.asObservable(),
      distributorErpRegistration$: distributorErpRegistrationSubject.asObservable(),
      isLoadCompanyDetailFailure$: failureSubject.asObservable(),
      isLoadDistributorErpRegistrationFailure$: failureSubject.asObservable(),
      userProfile$: of({
        userId: 123,
        emailAddress: 'john_doe@trimble.com',
        firstName: 'john',
        lastName: 'doe',
        userRoleTypes: [UserRoleTypeEnum.InternalCompanyStandardUser],
      }),
    } as Partial<StateService>;

    activatedRouteStub = {
      params: of({ id: '1' }),
      queryParams: of({ devMode: 'false' }),
    } as Partial<ActivatedRoute>;

    TestBed.configureTestingModule({
      declarations: [BranchConfigComponent],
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
        { provide: Router, useValue: routerStub },
        { provide: StateService, useValue: stateServiceStub },
        { provide: ActivatedRoute, useValue: activatedRouteStub },
        {
          provide: TRANSLOCO_SCOPE,
          useValue: {
            scope: [{ scope: 'branchConfig' }],
          },
          multi: true,
        },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(BranchConfigComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should set devMode to false by default', () => {
    expect(component.devMode).toBe(false);
  });

  it('should return false for isCommunicationMethodPolling when distributorErpRegistration is null', () => {
    expect(component.isCommunicationMethodPolling).toBe(false);
  });

  describe('ngOnInit', () => {
    it(`should navigate and set localStorage when devMode is true and isInternal is false`, async () => {
      activatedRouteStub.queryParams = of({ devMode: 'true' });
      const routerSpy = jest.spyOn(routerStub, 'navigate');
      const storageSpy = jest.spyOn(Storage.prototype, 'setItem');

      await component.ngOnInit();

      expect(storageSpy).toHaveBeenCalledWith('isNotInternalDeveloper', JSON.stringify(true));
      expect(routerSpy).toHaveBeenCalledWith(['/', AdminAssistPortalRoutes.BranchSearch]);
    });
  });

  [CommunicationMethodEnum.EDI, CommunicationMethodEnum.Callback, CommunicationMethodEnum.Email].forEach((method) => {
    it('should return false for isCommunicationMethodPolling when communication method is not polling', () => {
      component.distributorErpRegistration = {
        ...mockDistributorErpRegistration,
        procurementConfiguration: {
          communicationMethod: method,
        },
      } as DistributorErpRegistration;

      expect(component.isCommunicationMethodPolling).toBe(false);
    });
  });

  it('should return true for isCommunicationMethodPolling when communication method is polling', () => {
    component.distributorErpRegistration = {
      ...mockDistributorErpRegistration,
      procurementConfiguration: {
        communicationMethod: CommunicationMethodEnum.Polling,
      },
    } as DistributorErpRegistration;

    expect(component.isCommunicationMethodPolling).toBe(true);
  });

  it('should set devMode to true when query param devMode is true', () => {
    activatedRouteStub.queryParams = of({ devMode: 'true' });
    fixture = TestBed.createComponent(BranchConfigComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    expect(component.devMode).toBe(true);
  });

  it('should set the right translationBaseSelector when component initializes', () => {
    expect(component.translationBaseSelector).toBe('branchConfig');
  });

  it('should set the right breadcrumbItems when component initializes and devMode is false', () => {
    const translocoService = TestBed.inject(TranslocoService);

    jest.spyOn(translocoService, 'translate').mockImplementation((key: string) => {
      if (key === 'branchConfig.branchSearch') {
        return 'Branch Search';
      }

      if (key === 'branchConfig.distributorBranchConfig') {
        return 'Distributor Branch Config';
      }

      return key;
    });

    fixture = TestBed.createComponent(BranchConfigComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.breadcrumbItems).toEqual([
      { label: 'Branch Search', url: AdminAssistPortalRoutes.BranchSearch },
      { label: 'Distributor Branch Config', url: undefined },
    ]);
  });

  it('should set the right breadcrumbItems when component initializes and devMode is true', () => {
    const translocoService = TestBed.inject(TranslocoService);

    jest.spyOn(translocoService, 'translate').mockImplementation((key: string) => {
      if (key === 'branchConfig.branchSearch') {
        return 'Branch Search';
      }

      if (key === 'branchConfig.developerBranchConfig') {
        return 'Developer Branch Configuration';
      }

      return key;
    });

    activatedRouteStub.queryParams = of({ devMode: 'true' });

    fixture = TestBed.createComponent(BranchConfigComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.breadcrumbItems).toEqual([
      { label: 'Branch Search', url: AdminAssistPortalRoutes.BranchSearch },
      { label: 'Developer Branch Configuration', url: undefined },
    ]);
  });

  it('should populate companyDetail with the right data returned by service', () => {
    let stateService = TestBed.inject(StateService);
    const hideSpinnerSpy = jest.spyOn(stateService, 'hideSpinner');

    fixture = TestBed.createComponent(BranchConfigComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    companyDetailSubject.next({} as CompanyDetail);
    companyDetailSubject.next(mockDetailCompany);
    distributorErpRegistrationSubject.next(mockDistributorErpRegistration);

    expect(component.isLoading).toBe(false);
    expect(component.companyDetail).not.toBeNull();
    expect(hideSpinnerSpy).toHaveBeenCalled();
    expect(component.companyDetail).toEqual(mockDetailCompany);
  });

  it('should handle load company detail failure', () => {
    let stateService = TestBed.inject(StateService);
    const hideSpinnerSpy = jest.spyOn(stateService, 'hideSpinner');
    const showToastMessageSpy = jest.spyOn(stateService, 'showToastMessage');

    component.isLoading = true;

    fixture = TestBed.createComponent(BranchConfigComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    failureSubject.next(null);
    companyDetailSubject.next(mockDetailCompany);

    expect(component.isLoading).toBeFalsy();
    expect(hideSpinnerSpy).toHaveBeenCalled();
    expect(showToastMessageSpy).toHaveBeenCalledWith(new ToastMessageConfig('Failed to return company data', 'error'));
  });

  it('should handle load distributor erp registration failure', () => {
    let stateService = TestBed.inject(StateService);
    const hideSpinnerSpy = jest.spyOn(stateService, 'hideSpinner');
    const showToastMessageSpy = jest.spyOn(stateService, 'showToastMessage');

    component.isLoading = true;

    fixture = TestBed.createComponent(BranchConfigComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    failureSubject.next(null);
    distributorErpRegistrationSubject.next(mockDistributorErpRegistration);

    expect(component.isLoading).toBeFalsy();
    expect(hideSpinnerSpy).toHaveBeenCalled();
    expect(showToastMessageSpy).toHaveBeenCalledWith(
      new ToastMessageConfig('Failed to return ERP Registration data', 'error')
    );
  });

  describe('CalculatePricingSource Method', () => {
    it('should assign to effectiveDirectConnectFields the distributor profile when directConnectEnabled is false', () => {
      const testCompanyDetail = {
        ...mockDetailCompany,
        distributorProfile: {
          directConnectEnabled: false,
        } as any,
      } as CompanyDetail;

      component['calculatePricingSource'](testCompanyDetail);

      expect(component.companyDetail.effectiveDirectConnectFields).toBe(testCompanyDetail.distributorProfile);
    });

    it('should assign to effectiveDirectConnectFields object the distributorProfile from companyDetail when directConnectEnabled is true and directConnectUseParentProfile is false', () => {
      const testCompanyDetail = {
        ...mockDetailCompany,
        distributorProfile: {
          directConnectEnabled: true,
          directConnectUseParentProfile: false,
        } as any,
      } as CompanyDetail;

      component['calculatePricingSource'](testCompanyDetail);

      expect(component.companyDetail.effectiveDirectConnectFields).toBe(testCompanyDetail.distributorProfile);
    });

    it('should assign to effectiveDirectConnectFields object the associatedCompany distributorProfile when directConnectEnabled is true and directConnectUseParentProfile is true', () => {
      const associatedProfile = {
        directConnectEnabled: true,
        directConnectUseParentProfile: false,
      } as any;

      const testCompanyDetail = {
        ...mockDetailCompany,
        distributorProfile: {
          directConnectEnabled: true,
          directConnectUseParentProfile: true,
        } as any,
        associatedCompanies: [
          {
            tsoCompanyId: mockDetailCompany.tsoParentCompanyId,
            distributorProfile: associatedProfile,
          },
        ] as any,
      } as CompanyDetail;
      component['calculatePricingSource'](testCompanyDetail);

      expect(component.companyDetail.effectiveDirectConnectFields).toBe(associatedProfile);
    });

    it('should assign to effectiveDirectConnectFields object the associatedCompany distributorProfile tree level', () => {
      const associatedProfile = {
        directConnectEnabled: true,
        directConnectUseParentProfile: false,
      } as any;

      const testCompanyDetail = {
        ...mockDetailCompany,
        distributorProfile: {
          directConnectEnabled: true,
          directConnectUseParentProfile: true,
        } as any,
        associatedCompanies: [
          {
            tsoCompanyId: mockDetailCompany.tsoParentCompanyId,
            tsoParentCompanyId: 123,
            distributorProfile: {
              directConnectEnabled: true,
              directConnectUseParentProfile: true,
            },
          },
          {
            tsoCompanyId: 123,
            tsoParentCompanyId: mockDetailCompany.tsoParentCompanyId,
            distributorProfile: associatedProfile,
          },
        ] as any,
      } as CompanyDetail;
      component['calculatePricingSource'](testCompanyDetail);

      expect(component.companyDetail.effectiveDirectConnectFields).toBe(associatedProfile);
    });

    it('should assign to effectiveDirectConnectFields object the undefined value if associatedCompany was not found', () => {
      const testCompanyDetail = {
        ...mockDetailCompany,
        tsoParentCompanyId: undefined,
        distributorProfile: {
          directConnectEnabled: true,
          directConnectUseParentProfile: true,
        } as any,
        associatedCompanies: [] as any,
      } as CompanyDetail;
      component['calculatePricingSource'](testCompanyDetail);

      expect(component.companyDetail.effectiveDirectConnectFields).toBe(undefined);
    });

    it('should assign to effectiveDirectConnectFields undefined if associatedCompany was not found', () => {
      const associatedProfile = {
        directConnectEnabled: true,
        directConnectUseParentProfile: false,
        tsoParentCompanyId: 999,
      } as any;

      const testCompanyDetail = {
        ...mockDetailCompany,
        tsoParentCompanyId: 1,
        distributorProfile: {
          directConnectEnabled: true,
          directConnectUseParentProfile: true,
        } as any,
        associatedCompanies: [
          {
            distributorProfile: associatedProfile,
          },
        ] as any,
      } as CompanyDetail;
      component['calculatePricingSource'](testCompanyDetail);

      expect(component.companyDetail.effectiveDirectConnectFields).toBe(undefined);
    });

    it('should assign pricingSource as Price File when directConnectEnabled is false and effectiveDirectConnectFields is defined', () => {
      const testCompanyDetail = {
        ...mockDetailCompany,
        distributorProfile: {
          directConnectEnabled: false,
        } as any,
      } as CompanyDetail;

      component['calculatePricingSource'](testCompanyDetail);

      expect(component.companyDetail.pricingSource).toBe('Price File');
    });

    it('should assign pricingSource to undefined when directConnectEnabled is true and effectiveDirectConnectFields is not defined', () => {
      const testCompanyDetail = {
        ...mockDetailCompany,
        effectiveDirectConnectFields: undefined,
        distributorProfile: {
          directConnectEnabled: true,
        } as any,
      } as CompanyDetail;

      component['calculatePricingSource'](testCompanyDetail);

      expect(component.companyDetail.pricingSource).toBeUndefined();
    });

    it('should assign pricingSource as Direct Connect Legacy when directConnectEnabled is true and directConnectUseBoomi is false', () => {
      const testCompanyDetail = {
        ...mockDetailCompany,
        distributorProfile: {
          directConnectEnabled: true,
          directConnectUseParentProfile: false,
          directConnectUseBoomi: false,
        } as any,
      } as CompanyDetail;

      component['calculatePricingSource'](testCompanyDetail);

      expect(component.companyDetail.pricingSource).toBe('Direct Connect Legacy');
    });

    it('should assign pricingSource as Direct Connect Boomi when directConnectEnabled is true and directConnectUseBoomi is true', () => {
      const testCompanyDetail = {
        ...mockDetailCompany,
        distributorProfile: {
          directConnectEnabled: true,
          directConnectUseParentProfile: false,
          directConnectUseBoomi: true,
        } as any,
      } as CompanyDetail;

      component['calculatePricingSource'](testCompanyDetail);

      expect(component.companyDetail.pricingSource).toBe('Direct Connect Boomi');
    });
  });
});

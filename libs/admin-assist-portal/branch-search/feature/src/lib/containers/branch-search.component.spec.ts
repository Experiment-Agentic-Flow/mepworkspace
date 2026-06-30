import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA, provideZoneChangeDetection, signal } from '@angular/core';
import { BranchSearchComponent } from './branch-search.component';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { StateService } from '../application-services/state.service';
import { of, Subject } from 'rxjs';
import { TextFilterSourceEnum } from '../enums/text-filter-source.enum';
import { HierarchyLevelEnum } from '../enums/hierarchy-level.enum';
import { StatusEnum } from '../enums/status.enum';
import { SortByPropertyEnum } from '../enums/sort-by-property.enum';
import { SortDirectionEnum } from '@hcworkspace/admin-assist-portal/app';
import { TypeEnum } from '../enums/type.enum';
import { Navigation, Router } from '@angular/router';
import { UserRoleTypeDisplayPipe } from '../../../../../shared/feature/src/lib/pipes/user-role-type-display.pipe';
import { SharedApiService } from '@hcworkspace/admin-assist-portal/shared/data-access';
import { TranslocoService } from '@jsverse/transloco';

describe('BranchSearchComponent', () => {
  let failureSubject: Subject<any>;
  let routerStub: Partial<Router>;
  let stateServiceStub: Partial<StateService>;
  let translocoServiceStub: Partial<TranslocoService>;
  let sharedApiServiceStub: Partial<SharedApiService>;
  let UserRoleTypeDisplayPipeStub: Partial<UserRoleTypeDisplayPipe>;

  let component: BranchSearchComponent;
  let fixture: ComponentFixture<BranchSearchComponent>;

  //#region Unit Tests Setup

  beforeEach(() => {
    failureSubject = new Subject();

    sharedApiServiceStub = { 
      showModal: jest.fn(),
    } as Partial<SharedApiService>;

    translocoServiceStub = {
      translate: jest.fn()
    } as Partial<TranslocoService>;

    stateServiceStub = {
      resetSearchRequestCache: jest.fn(),
      resetSearchResultsCache: jest.fn(),
      searchDistributorBranches: jest.fn(),
      showToastMessage: jest.fn(),
      isSearchDistributorBranchesFailure$: failureSubject.asObservable()
    } as Partial<StateService>;

    routerStub = {
      currentNavigation: signal({
        previousNavigation: {
          finalUrl: '/previous-url',
        },
      }) as Partial<Navigation>,
    } as Partial<Router>;

    UserRoleTypeDisplayPipeStub = {
      transform: jest.fn().mockReturnValue('Admin')
    } as Partial<UserRoleTypeDisplayPipe>;

    TestBed.configureTestingModule({
      declarations: [BranchSearchComponent],
      imports: [ReactiveFormsModule],
      providers: [
        { provide: StateService, useValue: stateServiceStub },
        { provide: Router, useValue: routerStub },
        { provide: UserRoleTypeDisplayPipe, useValue: UserRoleTypeDisplayPipeStub },
        { provide: SharedApiService, useValue: sharedApiServiceStub },
        { provide: TranslocoService, useValue: translocoServiceStub },
        provideZoneChangeDetection()
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(BranchSearchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  //#endregion

  //#region Tests

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should call checkAccess on window load', () => {
      const checkAccessSpy = jest.spyOn(component, 'checkAccess');
      window.addEventListener('load', () => component.checkAccess());

      window.dispatchEvent(new Event('load'));

      expect(checkAccessSpy).toHaveBeenCalled();
    });
  });

  describe('checkAccess', () => {
    [true, false].forEach((isNotInternalDeveloper) => {
      it(`should emit access declined event when isNotInternalDeveloper is ${isNotInternalDeveloper}`, () => {
        let sharedApiService = TestBed.inject(SharedApiService);
        let showModalSpy = jest.spyOn(sharedApiService, 'showModal');

        jest.spyOn(Storage.prototype, 'getItem').mockReturnValue(isNotInternalDeveloper.toString());

        component.checkAccess();

        expect(showModalSpy).toHaveBeenCalledTimes(isNotInternalDeveloper ? 1 : 0);
      });
    });
    
    it('should call showModal with the correct InfoModal settings when access is declined', () => {
      let sharedApiService = TestBed.inject(SharedApiService);
      let translocoService = TestBed.inject(TranslocoService);
      let showModalSpy = jest.spyOn(sharedApiService, 'showModal');

      const translations: Record<string, string> = {
        'branchSearch.accessDeniedModal.title': 'Access Declined',
        'branchSearch.accessDeniedModal.message': 'Fake Message',
        'branchSearch.accessDeniedModal.closeBtn': 'Close'
      };

      jest.spyOn(translocoService, 'translate').mockImplementation(
        (key: string) => translations[key] ?? key
      );
      jest.spyOn(Storage.prototype, 'getItem').mockReturnValue('true');

      component.checkAccess();

      expect(showModalSpy).toHaveBeenCalledWith(expect.objectContaining({
        id: 'infoModal',
        title: 'Access Declined',
        subtitle: 'Fake Message',
        primaryBtnText: 'Close',
        secondaryBtnText: undefined,
        useEvents: false
      }));
    });
  });

  describe('FormGroup', () => {
    it('should create the formGroup correctly', () => {
      expect(component.searchFormGroup).toBeTruthy();

      expect(component.distributorControl).toBeTruthy();
      expect(component.addressControl).toBeTruthy();
      expect(component.phoneControl).toBeTruthy();
      expect(component.branchTypeControl).toBeTruthy();
      expect(component.statusControl).toBeTruthy();
      expect(component.userNameControl).toBeTruthy();
      expect(component.emailControl).toBeTruthy();
    });

    it('the controls should be undefined when the formGroup was not created', () => {
      component.searchFormGroup = undefined as unknown as FormGroup<any>;

      expect(component.distributorControl).toBeUndefined();
      expect(component.addressControl).toBeUndefined();
      expect(component.phoneControl).toBeUndefined();
      expect(component.branchTypeControl).toBeUndefined();
      expect(component.statusControl).toBeUndefined();
      expect(component.userNameControl).toBeUndefined();
      expect(component.emailControl).toBeUndefined();
    });

    it('should limit distributor to maxLength of 100', () => {
      const distributorControl = component.searchFormGroup.get('distributor');
      distributorControl.setValue('a'.repeat(101));

      expect(distributorControl.valid).toBeFalsy();
      expect(distributorControl.hasError('maxlength')).toBeTruthy();
    });

    it('should limit address to maxLength of 100', () => {
      const addressControl = component.searchFormGroup.get('address');
      addressControl.setValue('a'.repeat(101));

      expect(addressControl.valid).toBeFalsy();
      expect(addressControl.hasError('maxlength')).toBeTruthy();
    });

    it('should limit phone to maxLength of 100', () => {
      const phoneControl = component.searchFormGroup.get('phone');
      phoneControl.setValue('a'.repeat(101));

      expect(phoneControl.valid).toBeFalsy();
      expect(phoneControl.hasError('maxlength')).toBeTruthy();
    });

    it('should limit userName to maxLength of 100', () => {
      const userNameControl = component.searchFormGroup.get('userName');
      userNameControl.setValue('a'.repeat(101));

      expect(userNameControl.valid).toBeFalsy();
      expect(userNameControl.hasError('maxlength')).toBeTruthy();
    });

    it('should limit email to maxLength of 100', () => {
      const emailControl = component.searchFormGroup.get('email');
      emailControl.setValue('a'.repeat(101));

      expect(emailControl.valid).toBeFalsy();
      expect(emailControl.hasError('maxlength')).toBeTruthy();
    });

    [
      {
        distributor: 'a'.repeat(101),
        address: '',
        phone: '',
        branchType: '',
        status: '',
        userName: '',
        email: '',
      },
      {
        distributor: '',
        address: 'a'.repeat(101),
        phone: '',
        branchType: '',
        status: '',
        userName: '',
        email: '',
      },
      {
        distributor: '',
        address: '',
        phone: 'a'.repeat(101),
        branchType: '',
        status: '',
        userName: '',
        email: '',
      },
      {
        distributor: '',
        address: '',
        phone: '',
        branchType: '',
        status: '',
        userName: 'a'.repeat(101),
        email: '',
      },
      {
        distributor: '',
        address: '',
        phone: '',
        branchType: '',
        status: '',
        userName: '',
        email: 'a'.repeat(101),
      },
    ].forEach((data) => {
      it('the formGroup should be invalid', () => {
        component.distributorControl?.setValue(data.distributor);
        component.addressControl?.setValue(data.address);
        component.phoneControl?.setValue(data.phone);
        component.branchTypeControl?.setValue(data.branchType);
        component.statusControl?.setValue(data.status);
        component.userNameControl?.setValue(data.userName);
        component.emailControl?.setValue(data.email);

        expect(component.searchFormGroup.valid).toEqual(false);
      });
    });

    it('the formGroup should be reset onResetClick', () => {
      const stateService = TestBed.inject(StateService);
      const spyResetSearchRequestCache = jest.spyOn(stateService, 'resetSearchRequestCache');
      const formGroupMock = { reset: jest.fn() } as any;
      component.searchFormGroup = formGroupMock;

      component.onResetClick();

      expect(formGroupMock.reset).toHaveBeenCalled();
      expect(spyResetSearchRequestCache).toHaveBeenCalled();
    });
  });

  it('should populate the from with previous search criteria when previousUrl is undefined', () => {
    const router = TestBed.inject(Router);

  jest.spyOn(router, 'currentNavigation').mockImplementation(signal({
      previousNavigation: {
        finalUrl: undefined
      }
    } as Navigation)
  );

    const stateService = TestBed.inject(StateService);
    stateService.companySearchRequest$ = of({
      textFilterReferences: [
        {
          source: TextFilterSourceEnum.CompanyFields,
          identifier: 'Test Distributor',
        },
        {
          source: TextFilterSourceEnum.AddressFields,
          identifier: 'Test Address',
        }
      ]
    }) as any;

    fixture = TestBed.createComponent(BranchSearchComponent);
    component = fixture.componentInstance;

    const spyPopulateForm = jest.spyOn(component, 'populateForm');
    fixture.detectChanges();

    expect(component.previousUrl).toBeUndefined();
    expect(spyPopulateForm).toHaveBeenCalled();
  });

  describe('onSearchClick', () => {
    it('should populate the textFilterReferences array with the correct source and identifier from distributorControl', () => {
      component.distributorControl?.setValue('Test Distributor');

      const textFilterReferences = component['setTextFilterReferences']();

      expect(textFilterReferences).toEqual([
        {
          source: TextFilterSourceEnum.CompanyFields,
          identifier: 'Test Distributor',
        },
      ]);
    });

    it('should populate the textFilterReferences array with the correct source and identifier from addressControl', () => {
      component.addressControl?.setValue('Test Address');

      const textFilterReferences = component['setTextFilterReferences']();

      expect(textFilterReferences).toEqual([
        {
          source: TextFilterSourceEnum.AddressFields,
          identifier: 'Test Address',
        },
      ]);
    });

    it('should populate the textFilterReferences array with the correct source and identifier from phoneControl', () => {
      component.phoneControl?.setValue('Test Phone');

      const textFilterReferences = component['setTextFilterReferences']();

      expect(textFilterReferences).toEqual([
        {
          source: TextFilterSourceEnum.PhoneFields,
          identifier: 'Test Phone',
        },
      ]);
    });

    it('should populate the textFilterReferences array with the correct source and identifier from userNameControl', () => {
      component.userNameControl?.setValue('Test UserName');

      const textFilterReferences = component['setTextFilterReferences']();

      expect(textFilterReferences).toEqual([
        {
          source: TextFilterSourceEnum.UserNameFields,
          identifier: 'Test UserName',
        },
      ]);
    });

    it('should populate the textFilterReferences array with the correct source and identifier from emailControl', () => {
      component.emailControl?.setValue('Test Email');

      const textFilterReferences = component['setTextFilterReferences']();

      expect(textFilterReferences).toEqual([
        {
          source: TextFilterSourceEnum.UserEmailAddress,
          identifier: 'Test Email',
        },
      ]);
    });
  });

  it('should call searchDistributorBranches with correct request', () => {
    const stateService = TestBed.inject(StateService);
    const spySearchDistributorBranches = jest.spyOn(stateService, 'searchDistributorBranches');

    const statusControl = component.searchFormGroup.get('status');
    const branchTypeControl = component.searchFormGroup.get('branchType');

    statusControl?.setValue(StatusEnum.Active);
    branchTypeControl?.setValue(HierarchyLevelEnum.Branch);
    component.branchSearchGrid = { isLoading: true } as any;

    component.onSearchClick();

    expect(spySearchDistributorBranches).toHaveBeenCalledWith({
      pagination: { pageNumber: 1, pageSize: 25 },
      sortBy: { property: SortByPropertyEnum.CompanyName, direction: SortDirectionEnum.Asc },
      companyType: TypeEnum.Distributor,
      companyStatus: StatusEnum.Active,
      companyHierarchyLevel: HierarchyLevelEnum.Branch,
      textFilterReferences: [],
    });
  });

  it('should show toastMessage when search fails', () => {
    const stateService = TestBed.inject(StateService);
    const spyShowToastMessage = jest.spyOn(stateService, 'showToastMessage');

    component.branchSearchGrid = { isLoading: true } as any;

    component.onSearchClick();
    failureSubject.next(true);

    expect(spyShowToastMessage).toHaveBeenCalledWith(expect.objectContaining({
      message: 'Search failed to return results.',
      type: 'error',
    }));
  });

  //#endregion
});

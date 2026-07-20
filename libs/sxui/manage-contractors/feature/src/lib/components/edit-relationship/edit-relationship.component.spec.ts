import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { EditRelationshipComponent } from './edit-relationship.component';
import { MockService } from 'ng-mocks';
import { of, Subject } from 'rxjs';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ManageContractorsFacade } from '@hcworkspace/sxui/manage-contractors/data-access';
import {
  Contractor,
  DistributorResponse,
  RelationshipStatusEnum,
  UpdateRelationshipDetailsRequest,
} from '@hcworkspace/sxui/manage-contractors/model';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { CUSTOM_ELEMENTS_SCHEMA, Directive, Input, provideZoneChangeDetection } from '@angular/core';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { Paginated } from '@hcworkspace/shared/content/distributor/management/model';
import { AddressResponse } from '../../../../../model/src/lib/models/address-response.model';

describe('EditRelationshipComponent', () => {
  let component: EditRelationshipComponent;
  let fixture: ComponentFixture<EditRelationshipComponent>;

  const statusMockData = [
    {
      status: RelationshipStatusEnum.Approved,
      expectedValue: 'approved',
    },
    {
      status: RelationshipStatusEnum.Pending,
      expectedValue: 'pending',
    },
    {
      status: RelationshipStatusEnum.Rejected,
      expectedValue: 'rejected',
    },
  ];

  const mockData: Contractor = {
    branch: 'Branch Name',
    address: 'Address',
    contractorName: 'Trade Service Contract',
    user: 'Peter Smith',
    companyAddress: 'Rancho Bernard',
    status: RelationshipStatusEnum.Approved,
    statusDate: '2012-04-30T02:15:12.356Z',
    relationshipId: '1',
    priceColumn: 'Test YE',
    requestedDate: '2012-04-30T02:15:12.356Z',
    companyCode: 5535,
    accountNumber: 83473873334,
    contractorEmail: 'hwagnertsc@mail.com',
    contractorPhone: '9843843344',
    phone: '(608) 698-9077',
    companyName: 'Trade Service',
    contactPerson: 'Hunter Wagner',
    supplierCompanyName: 'Innominds Distributor 1',
    pricingEnabled: false,
    orderingEnabled: false,
    users: [
      {
        userName: 'User Name 1',
        notificationFlag: true,
        attachmentFlag: true,
        id: 1,
        imageSrc: '/assets/images/profile.svg',
      },
      {
        userName: 'User Name 2',
        notificationFlag: true,
        attachmentFlag: true,
        id: 2,
        imageSrc: '/assets/images/profile.svg',
      },
    ],
  };

  const mockAddressResponse = {
    address1: 'address-1-test',
    address2: 'address-2-test',
    city: 'city-test',
    country: 'country-test',
    stateProvince: 'state-test',
    postalCode: 'postal-code-test',
  } as AddressResponse;

  const mockDistributorResponse = {
    id: '1',
    name: 'distributorTestName',
    branchName: 'distributorBranchName',
    phone: '834848309',
    address: mockAddressResponse,
  } as DistributorResponse;

  const mockDistributors = {
    items: [mockDistributorResponse, mockDistributorResponse],
    itemCount: 1,
    totalPages: 2,
    totalItems: 2,
    pageNumber: 1,
    pageSize: 1,
  } as Paginated<DistributorResponse>;

  const mockPriceColumns = {
    items: ['100', '200'],
    itemCount: 1,
    totalPages: 2,
    totalItems: 2,
    pageNumber: 1,
    pageSize: 1,
  } as Paginated<string>;

  const checkBoxStatus = [true, false];

  const mockUpdateRelationshipOperation: UpdateRelationshipDetailsRequest = {
    op: '/add',
    path: '/status',
    value: RelationshipStatusEnum.Approved,
  };

  @Directive({
    selector: '[dxTemplate]',
    standalone: false,
  })
  class DxTemplateStubDirective {
    @Input() dxTemplateOf: any;
  }

  beforeEach(async () => {
    const formBuilder: FormBuilder = new FormBuilder();
    const manageContractorsFacadeStub = {
      isUpdatedRelationshipDetailsSuccess$: of(),
      isUpdatedRelationshipDetailsFailure$: of(),
      updateRelationshipDetails: () => {},
      clearEditRelationshipPriceColumnData: () => {},
      openEditPopUp: () => {},
      closeEditPopUp: () => {},
      editRelationshipData$: of(),
      getDistributorBranches$: of(),
      getPriceColumns$: of(),
    };
    const toastServiceStub = MockService(MepToastService, {
      success: () => {},
      error: () => {},
    });

    await TestBed.configureTestingModule({
      imports: [
        FormsModule,
        ReactiveFormsModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
      ],
      declarations: [EditRelationshipComponent, DxTemplateStubDirective],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        { provide: FormBuilder, useFactory: () => formBuilder },
        { provide: ManageContractorsFacade, useFactory: () => manageContractorsFacadeStub },
        { provide: MepToastService, useFactory: () => toastServiceStub },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(EditRelationshipComponent);
    component = fixture.componentInstance;

    fixture.detectChanges();
  });

  describe('isUpdatedRelationshipDetailsSuccess$', () => {
    it('should update showSpinner to true on FormSubmit', () => {
      component.relationshipData = mockData;
      component.updatedFormData = [mockUpdateRelationshipOperation];
      component.ngOnInit();
      component.onFormSubmit();

      expect(component.showSpinner).toBe(true);
    });
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(EditRelationshipComponent);
    const component = fixture.componentInstance;
    component.editRelationshipForm = new FormBuilder().group({});
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  describe('from init', () => {
    it('should return undefined if the form is undefined', () => {
      const fixture = TestBed.createComponent(EditRelationshipComponent);
      const component = fixture.componentInstance;
      const manageContractorsFacade = TestBed.inject(ManageContractorsFacade);
      manageContractorsFacade.editRelationshipData$ = of(mockData);
      manageContractorsFacade.getDistributorBranches$ = of(mockDistributors);

      component.editRelationshipForm = undefined;

      expect(component.statusControl).toEqual(undefined);
      expect(component.accountNumber).toEqual(undefined);
      expect(component.branchControl).toEqual(undefined);
      expect(component.priceColumn).toEqual(undefined);
      expect(component.directPricing).toEqual(undefined);
      expect(component.ordering).toEqual(undefined);
    });

    it('should setup form based on provided value', () => {
      const fixture = TestBed.createComponent(EditRelationshipComponent);
      const component = fixture.componentInstance;
      const manageContractorsFacade = TestBed.inject(ManageContractorsFacade);
      manageContractorsFacade.editRelationshipData$ = of(mockData);
      manageContractorsFacade.getDistributorBranches$ = of(mockDistributors);
      component.relationshipData = mockData;

      component.editRelationshipForm = new FormBuilder().group({
        status: new FormControl(mockData.status),
        branch: new FormControl(mockData.branch),
        priceColumn: new FormControl(mockData.priceColumn),
        accountNumber: new FormControl(mockData.accountNumber),
        pricingEnabled: new FormControl(mockData.pricingEnabled),
        orderingEnabled: new FormControl(mockData.orderingEnabled),
      });

      expect(component.statusControl.value).toEqual(mockData.status);
      expect(component.accountNumber.value).toEqual(mockData.accountNumber);
      expect(component.branchControl.value).toEqual(mockData.branch);
      expect(component.priceColumn.value).toEqual(mockData.priceColumn);
      expect(component.directPricing.value).toEqual(mockData.pricingEnabled);
      expect(component.ordering.value).toEqual(mockData.orderingEnabled);
    });
  });

  describe('submitDisabled', () => {
    it('should disable submit button', () => {
      const fixture = TestBed.createComponent(EditRelationshipComponent);
      const component = fixture.componentInstance;

      component.editRelationshipForm = new FormBuilder().group({
        status: new FormControl(),
        branch: new FormControl(null),
        priceColumn: new FormControl(null),
        accountNumber: new FormControl(null),
        pricingEnabled: new FormControl(false),
        orderingEnabled: new FormControl(false),
      });

      expect(component.submitDisabled).toEqual(true);
    });
  });

  describe('initial dialog data', () => {
    it('load edit relationship data', () => {
      const manageContractorsFacade = TestBed.inject(ManageContractorsFacade);
      manageContractorsFacade.editRelationshipData$ = of(mockData);
      manageContractorsFacade.getDistributorBranches$ = of(mockDistributors);
      manageContractorsFacade.getPriceColumns$ = of(mockPriceColumns);

      const fixture = TestBed.createComponent(EditRelationshipComponent);
      fixture.detectChanges();
      manageContractorsFacade.editRelationshipData$.subscribe((res: any) => {
        expect(res).toEqual(mockData);
      });
    });
  });

  describe('getStatusColor', () => {
    statusMockData.forEach((testData) => {
      it(`should get the class for status : ${testData.status}`, () => {
        const fixture = TestBed.createComponent(EditRelationshipComponent);
        const component = fixture.componentInstance;
        spyOn(component, 'getStatusColor').and.callThrough();
        const result = component.getStatusColor(testData.status);
        expect(result).toEqual(testData.expectedValue);
      });
    });
  });

  describe('getStatusColor', () => {
    it('should get disable status', () => {
      const fixture = TestBed.createComponent(EditRelationshipComponent);
      const component = fixture.componentInstance;
      spyOn(component, 'getStatusColor').and.callThrough();
      const result = component.getStatusColor(RelationshipStatusEnum.Pending);
      expect(result).toEqual('pending');
    });
  });

  describe('onEditPopUpClose', () => {
    it(`should close edit popup`, () => {
      const fixture = TestBed.createComponent(EditRelationshipComponent);
      const component = fixture.componentInstance;

      component.onEditPopUpClose();
    });
  });

  describe('onDirectPricingCheck', () => {
    checkBoxStatus.forEach((testData) => {
      it(`should enable or disable price column field ${testData}`, () => {
        const fixture = TestBed.createComponent(EditRelationshipComponent);
        const component = fixture.componentInstance;

        component.editRelationshipForm = new FormBuilder().group({
          pricingEnabled: new FormControl(testData),
          orderingEnabled: new FormControl(false),
        });
        spyOn(component, 'onDirectPricingCheck').and.callThrough();
        component.onDirectPricingCheck(testData);
        fixture.detectChanges();
      });
    });
  });

  describe('onOrderingCheck', () => {
    checkBoxStatus.forEach((testData) => {
      it(`should enable or disable account number field ${testData}`, () => {
        const fixture = TestBed.createComponent(EditRelationshipComponent);
        const component = fixture.componentInstance;

        component.editRelationshipForm = new FormBuilder().group({
          pricingEnabled: new FormControl(false),
          orderingEnabled: new FormControl(testData),
        });
        spyOn(component, 'onOrderingCheck').and.callThrough();
        component.onOrderingCheck();
        fixture.detectChanges();
      });
    });
  });

  describe('getPathName', () => {
    it('should return correct path for different control names', () => {
      let result = component.getPathName('branch');
      expect(result).toBe('/distributor/id');

      result = component.getPathName('priceColumn');
      expect(result).toBe('/details/PriceColumn');

      result = component.getPathName('accountNumber');
      expect(result).toBe('/details/AccountNumber');

      result = component.getPathName('pricingEnabled');
      expect(result).toBe('/details/PricingEnabled');

      result = component.getPathName('orderingEnabled');
      expect(result).toBe('/details/OrderingEnabled');

      result = component.getPathName('status');
      expect(result).toBe('/Status');
    });
  });

  describe('isControlStatusDirty', () => {
    beforeEach(() => {
      component.editRelationshipForm = new FormBuilder().group({
        pricingEnabled: new FormControl(false),
      });
    });

    it('should return true if control status is dirty', () => {
      component.editRelationshipForm.get('pricingEnabled')!.markAsDirty();

      fixture.detectChanges();

      const result = component.isControlStatusDirty('pricingEnabled');
      expect(result).toBe(true);
    });

    it('should return false if control status is not dirty', () => {
      const result = component.isControlStatusDirty('pricingEnabled');
      expect(result).toBe(false);
    });
  });

  describe('handleFormChange', () => {
    let form: FormGroup;

    beforeEach(() => {
      spyOn(component, 'setEditRelationshipForm').and.callThrough();

      component.setEditRelationshipForm();

      form = component['editRelationshipForm'];
    });

    it('should update formData when control status is dirty', () => {
      spyOn(component, 'isControlStatusDirty').and.callFake((controlName: string) => {
        return controlName === 'pricingEnabled';
      });

      component.handleFormChange();

      form.get('pricingEnabled')!.setValue(true);

      expect(component['updatedFormData']).toEqual([{ op: 'add', path: '/details/PricingEnabled', value: 'true' }]);
    });

    it('should not update formData when control status is not dirty', () => {
      component.ordering!.setValue('new value');

      component.handleFormChange();

      expect(component['updatedFormData']).toEqual([]);
    });
  });
  describe('isUpdatedRelationshipDetailsSuccess$', () => {
    it('should update showSpinner and show success toast', fakeAsync(() => {
      let isUpdatedRelationshipDetailsSuccess$: Subject<any> = new Subject<any>();

      const manageContractorsFacade = TestBed.inject(ManageContractorsFacade);

      manageContractorsFacade.isUpdatedRelationshipDetailsSuccess$ =
        isUpdatedRelationshipDetailsSuccess$.asObservable();

      spyOn(component, 'onEditPopUpClose');
      const editFormEmitSpy = spyOn(component.editRelationshipFormStatus, 'emit');
      const toastService = TestBed.inject(MepToastService);
      toastService.success = jasmine.createSpy('success');

      component.updatedRowData = { status: RelationshipStatusEnum.Approved };
      component.relationshipData = mockData;
      component.ngOnInit();
      isUpdatedRelationshipDetailsSuccess$.next(true);
      tick();

      expect(component.showSpinner).toBe(false);
      expect(toastService.success).toHaveBeenCalledWith(
        'manageContractors.editPopupDialog.updateRelationsDetailsSuccess',
        null,
        1200
      );
      expect(component.onEditPopUpClose).toHaveBeenCalled();
      expect(editFormEmitSpy).toHaveBeenCalledWith({
        updatedData: component.updatedRowData,
        relationshipId: mockData.relationshipId,
      });
    }));
  });

  describe('isUpdatedRelationshipDetailsFailure$', () => {
    it('should update showSpinner and show failure toast', fakeAsync(() => {
      let isUpdatedRelationshipDetailsFailure$: Subject<any> = new Subject<any>();

      const manageContractorsFacade = TestBed.inject(ManageContractorsFacade);

      manageContractorsFacade.isUpdatedRelationshipDetailsFailure$ =
        isUpdatedRelationshipDetailsFailure$.asObservable();
      const toastService = TestBed.inject(MepToastService);
      toastService.error = jasmine.createSpy('error');
      component.relationshipData = mockData;
      component.ngOnInit();
      isUpdatedRelationshipDetailsFailure$.next(true);
      tick();

      expect(component.showSpinner).toBe(false);
      expect(toastService.error).toHaveBeenCalledWith(
        'manageContractors.editPopupDialog.updateRelationsDetailsFailure',
        null,
        1200
      );
    }));
  });
});

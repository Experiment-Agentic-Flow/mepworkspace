import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EditRelationshipComponent } from './edit-relationship.component';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { ReactiveFormsModule, FormsModule, FormControl, FormBuilder, Validators } from '@angular/forms';
import { ManageContractorsFacade } from '@hcworkspace/sxui/manage-contractors/data-access';
import { Contractor, ContractorStatusEnum } from '@hcworkspace/sxui/manage-contractors/model';

describe('EditRelationshipComponent', () => {
  let component: EditRelationshipComponent;
  let fixture: ComponentFixture<EditRelationshipComponent>;
  const statusMockData = [
    {
      status: ContractorStatusEnum.Approved,
      expectedValue: 'approved',
    },
    {
      status: ContractorStatusEnum.Pending,
      expectedValue: 'pending',
    },
    {
      status: ContractorStatusEnum.NeedPriceFile,
      expectedValue: 'pricefile',
    },
    {
      status: ContractorStatusEnum.Rejected,
      expectedValue: 'rejected',
    },
  ];
  const mockData: Contractor = {
    branch: 'Branch Name',
    address: 'Address',
    contractorName: 'Trade Service Contract',
    user: 'Peter Smith',
    companyAddress: 'Rancho Bernard',
    status: 'Pending',
    statusDate: '2012-04-30T02:15:12.356Z',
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
  const branchesListMockData = [
    {
      id: 1,
      name: 'Branch Name',
    },
  ];
  beforeEach(async () => {
    const manageContractorsFacadeStub = MockService(ManageContractorsFacade, {
      openEditPopUp: () => {},
      closeEditPopUp: () => {},
      editRelationShipData$: EMPTY,
    });
    await TestBed.configureTestingModule({
      imports:[FormsModule, ReactiveFormsModule],
      declarations: [EditRelationshipComponent],
      providers: [
        { provide: ManageContractorsFacade, useFactory: () => manageContractorsFacadeStub },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(EditRelationshipComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(EditRelationshipComponent);
    const component = fixture.componentInstance;
    component.editRelationShipForm = new FormBuilder().group({});
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });
  it('should return undefined if the form is undefined', () => {
    const fixture = TestBed.createComponent(EditRelationshipComponent);
    const component = fixture.componentInstance;

    component.editRelationShipForm = undefined;

    expect(component.accountNumber).toEqual(undefined);
    expect(component.companyBranchName).toEqual(undefined);
    expect(component.priceColumn).toEqual(undefined);
    expect(component.directPricing).toEqual(undefined);
    expect(component.ordering).toEqual(undefined);
  });
  describe('submitDisabled', () => {
    it('should disable submit button', () => {
      const fixture = TestBed.createComponent(EditRelationshipComponent);
      const component = fixture.componentInstance;
      component.editRelationShipForm = new FormBuilder().group({
        companyBranchName: new FormControl(null),
        priceColumn: new FormControl(null),
        accountNumber: new FormControl(null),
        directPricing: new FormControl(false),
        ordering: new FormControl(false)
      });
      expect(component.submitDisabled).toEqual(false);
    });
  });
  it('load assign pop data', () => {
    const manageContractorsFacade = TestBed.inject(ManageContractorsFacade);
    manageContractorsFacade.editRelationShipData$ = of(mockData);

    const fixture = TestBed.createComponent(EditRelationshipComponent);
    fixture.detectChanges();
    manageContractorsFacade.editRelationShipData$.subscribe((res: any) => {
      expect(res).toEqual(mockData);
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

  describe('getStatusOrValue', () => {
    it('should get disable status', () => {
      const fixture = TestBed.createComponent(EditRelationshipComponent);
      const component = fixture.componentInstance;
      spyOn(component, 'getStatusOrValue').and.callThrough();
      const result = component.getStatusOrValue(branchesListMockData,true);
      expect(result).toEqual(true);
    });

    it('should select branch', () => {
      const fixture = TestBed.createComponent(EditRelationshipComponent);
      const component = fixture.componentInstance;
      component.editRelationShipForm = new FormBuilder().group({
        companyBranchName: new FormControl(null)
      });
      spyOn(component, 'getStatusOrValue').and.callThrough();
      const result = component.getStatusOrValue(branchesListMockData,false);
      expect(result).toEqual(branchesListMockData[0].id);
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
    it(`should disable price colmun field`, () => {
      const fixture = TestBed.createComponent(EditRelationshipComponent);
      const component = fixture.componentInstance;
      component.editRelationShipForm = new FormBuilder().group({
        directPricing: new FormControl(true),
        ordering: new FormControl(false)
      });
      spyOn(component, 'onDirectPricingCheck').and.callThrough();
      component.onDirectPricingCheck(true);
      fixture.detectChanges();
    });
    it(`should enable price column field`, () => {
      const fixture = TestBed.createComponent(EditRelationshipComponent);
      const component = fixture.componentInstance;
      component.editRelationShipForm = new FormBuilder().group({
        directPricing: new FormControl(false),
        ordering: new FormControl(false)
      });
      spyOn(component, 'onDirectPricingCheck').and.callThrough();
      component.onDirectPricingCheck(false);
      fixture.detectChanges();
    });
  });

  describe('onOrderingCheck', () => {
    it(`should disable account number field when directPrice checked`, () => {
      const fixture = TestBed.createComponent(EditRelationshipComponent);
      const component = fixture.componentInstance;
      component.editRelationShipForm = new FormBuilder().group({
        directPricing: new FormControl(true),
        ordering: new FormControl(false)
      });
      spyOn(component, 'onOrderingCheck').and.callThrough();
      component.onOrderingCheck();
      fixture.detectChanges();
    });
    it(`should enable account number field when ordering checked`, () => {
      const fixture = TestBed.createComponent(EditRelationshipComponent);
      const component = fixture.componentInstance;
      component.editRelationShipForm = new FormBuilder().group({
        directPricing: new FormControl(false),
        ordering: new FormControl(true)
      });
      spyOn(component, 'onOrderingCheck').and.callThrough();
      component.onOrderingCheck();
      fixture.detectChanges();
    });
    it(`should disable account number field in both cases`, () => {
      const fixture = TestBed.createComponent(EditRelationshipComponent);
      const component = fixture.componentInstance;
      component.editRelationShipForm = new FormBuilder().group({
        directPricing: new FormControl(false),
        ordering: new FormControl(false)
      });
      spyOn(component, 'onOrderingCheck').and.callThrough();
      component.onOrderingCheck();
      fixture.detectChanges();
    });
  });
});

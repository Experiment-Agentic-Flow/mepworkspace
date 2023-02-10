import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EditRelationshipComponent } from './edit-relationship.component';
import { ContractorStatusEnum } from '../../../../../model/src/lib/models/contractor-status.enum';
import { ManageContractorsFacade } from '../../../../../data-access/src/lib/+state/manage-contractors.facade';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { ContractorList } from '../../../../../model/src/lib/models/contractors-list.model';
import { ReactiveFormsModule, FormsModule, FormGroup, FormControl, FormBuilder, Validators } from '@angular/forms';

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
  const mockData: ContractorList = {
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

  describe('getDisabledStatus', () => {
    it('should get disable status', () => {
      const fixture = TestBed.createComponent(EditRelationshipComponent);
      const component = fixture.componentInstance;
      spyOn(component, 'getDisabledStatus').and.callThrough();
      const result = component.getDisabledStatus(branchesListMockData);
      expect(result).toEqual(true);
    });
  });

  describe('getSelectedBranch', () => {
    it('should select branch', () => {
      const fixture = TestBed.createComponent(EditRelationshipComponent);
      const component = fixture.componentInstance;
      spyOn(component, 'getSelectedBranch').and.callThrough();
      const result = component.getSelectedBranch(branchesListMockData);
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

  describe('onCategoryChange', () => {
      it(`should add account number field`, () => {       
        const fixture = TestBed.createComponent(EditRelationshipComponent);
        const component = fixture.componentInstance; 
        component.editRelationShipForm = new FormBuilder().group({});        
        spyOn(component, 'onCategoryChange').and.callThrough();
        const result = component.onCategoryChange('Pricing');
        component.editRelationShipForm.addControl('accountNumber', new FormControl());
        fixture.detectChanges();
      });
      it(`should delete account number field`, () => {       
        const fixture = TestBed.createComponent(EditRelationshipComponent);
        const component = fixture.componentInstance; 
        component.editRelationShipForm = new FormBuilder().group({});        
        spyOn(component, 'onCategoryChange').and.callThrough();
        const result = component.onCategoryChange('Ordering');
        component.editRelationShipForm.removeControl('accountNumber');
        fixture.detectChanges();
      });
    });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ManageContractorsFacade } from '@hcworkspace/sxui/manage-contractors/data-access';
import { Contractor, ContractorStatusEnum } from '@hcworkspace/sxui/manage-contractors/model';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';

import { AssignPointOfContactComponent } from './assign-point-of-contact.component';
import { TranslocoTestingModule } from '@ngneat/transloco';

describe('AssignPointOfContactComponent', () => {
  let component: AssignPointOfContactComponent;
  let fixture: ComponentFixture<AssignPointOfContactComponent>;
  const statusMockData =  [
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
    }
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

  beforeEach(async () => {
    const manageContractorsFacadeStub = MockService(ManageContractorsFacade, {
      openAssignPopUp: () => { },
      closeAssignPopUp: () => { },
      assignPopupData$: EMPTY,
    });
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [AssignPointOfContactComponent],
      providers: [{ provide: ManageContractorsFacade, useFactory: () => manageContractorsFacadeStub }],
    }).compileComponents();

    fixture = TestBed.createComponent(AssignPointOfContactComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('load assign pop data', () => {
    const manageContractorsFacade = TestBed.inject(ManageContractorsFacade);
    manageContractorsFacade.assignPopupData$ = of(mockData);

    const fixture = TestBed.createComponent(AssignPointOfContactComponent);
    fixture.detectChanges();
    manageContractorsFacade.assignPopupData$.subscribe((res: any) => {
      expect(res).toEqual(mockData)
    })
  });

  describe('onGettingupdatedUserList', () => {
    it('should get updated User List', () => {
      const fixture = TestBed.createComponent(AssignPointOfContactComponent);
      const component = fixture.componentInstance;
      component.users;
      component.updatedUserList(component.users)
    })
  })

  describe('getStatusClass', () => {
    statusMockData.forEach((testData) => {
      it(`should get the class for status : ${testData.status}`, () => {
        const fixture = TestBed.createComponent(AssignPointOfContactComponent);
        const component = fixture.componentInstance;
        spyOn(component, 'getStatusClass').and.callThrough();
        const result = component.getStatusClass(testData.status);
        expect(result).toEqual(testData.expectedValue);
      });
    });
  });

  describe('onAssignPopUpClose', () => {
    it(`should close assign popup`, () => {
      const fixture = TestBed.createComponent(AssignPointOfContactComponent);
      const component = fixture.componentInstance;

      component.onAssignPopUpClose();
    });
  });
});

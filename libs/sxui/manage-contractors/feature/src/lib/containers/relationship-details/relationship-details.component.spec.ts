import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { DxAccordionModule, DxScrollViewModule } from 'devextreme-angular';
import { MockComponent } from 'ng-mocks';
import { RelationshipDetailsComponent } from './relationship-details.component';
import { ChipComponent } from '@hcworkspace/shared/user-interface/mep-chips';
import { ContractorList, ContractorStatusEnum } from '@hcworkspace/sxui/manage-contractors/model';

describe('ContractorsListGridComponent', () => {
  let component: RelationshipDetailsComponent;
  let fixture: ComponentFixture<RelationshipDetailsComponent>;

  const mockContractorData = {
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
      },
      {
        userName: 'User Name 2',
        notificationFlag: true,
        attachmentFlag: true,
      },
    ],
  } as ContractorList;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [RelationshipDetailsComponent, MockComponent(ChipComponent)],
      imports: [TranslocoTestingModule, TranslocoLocaleModule.init(), DxScrollViewModule, DxAccordionModule],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
    }).compileComponents();

    fixture = TestBed.createComponent(RelationshipDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));
  it('should create', () => {
    expect(component).toBeTruthy();
  });


  describe('get colors', () => {
    const cases = [
      {
        status: ContractorStatusEnum.Approved,
        expectedColor: '#006638',
        expectedBackgroundColor: '#e0eccf'
      },
      {
        status: ContractorStatusEnum.Pending,
        expectedColor: '#e49325',
        expectedBackgroundColor: '#fff5e4'
      },
      {
        status: ContractorStatusEnum.NeedPriceFile,
        expectedColor: '#252a2e',
        expectedBackgroundColor: '#cbcdd6'
      },
      {
        status: ContractorStatusEnum.Rejected,
        expectedColor: '#ab1f26',
        expectedBackgroundColor: '#fbd4d7'

      },
    ];

    cases.forEach((testData) => {
      it(`should provide the background color and color for status ${testData.status}`, () => {
        const fixture = TestBed.createComponent(RelationshipDetailsComponent);
        const component = fixture.componentInstance;
        component.rowData = mockContractorData;
        component.getStatusColorCodes(testData.status);
        expect(component.color).toEqual(testData.expectedColor);
        expect(component.backgroundColor).toEqual(testData.expectedBackgroundColor);
      });
    });
  });
});

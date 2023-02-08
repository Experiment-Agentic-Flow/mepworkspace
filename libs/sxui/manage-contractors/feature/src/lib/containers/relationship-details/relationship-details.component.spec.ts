import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { DxAccordionModule, DxScrollViewModule } from 'devextreme-angular';
import { MockComponent, MockService } from 'ng-mocks';
import { RelationshipDetailsComponent } from './relationship-details.component';
import { ChipComponent } from '@hcworkspace/shared/user-interface/mep-chips';
import { ContractorStatusEnum, ContractorList } from '@hcworkspace/sxui/manage-contractors/model';
import { ManageContractorsFacade } from '../../../../../data-access/src/lib/+state/manage-contractors.facade';

describe('RelationshipDetailsComponent', () => {
  let component: RelationshipDetailsComponent;
  let fixture: ComponentFixture<RelationshipDetailsComponent>;

  const mockContractorList = {
    branch: 'TSC',
    address: 'San Diego CA9',
    contractorName: 'TSC IAN JOSLIN',
    user: 'Kelly Test',
    companyAddress: 'San Diego CA',
    status: 'Approved',
    priceColumn: 'Price',
    companyCode: 5535,
    accountNumber: 83473873334,
    contractorEmail: 'hwagnertsc@mail.com',
    contractorPhone: '9843843344',
    phone: '(608) 698-9077',
    companyName: 'Trade Service',
    contactPerson: 'Hunter Wagner',
    supplierCompanyName: 'Innominds Distributor 1',
  } as ContractorList;

  beforeEach(waitForAsync(() => {
    const manageContractorsFacadeStub = MockService(ManageContractorsFacade, {
      openAssignPopUp: () => {},
      closeAssignPopUp: () => {},
      openUploadPopUp: () => {},
      closeUploadPopUp: () => {},
    });
    TestBed.configureTestingModule({
      declarations: [RelationshipDetailsComponent, MockComponent(ChipComponent)],
      imports: [TranslocoTestingModule, TranslocoLocaleModule.forRoot(), DxScrollViewModule, DxAccordionModule],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: ManageContractorsFacade, useFactory: () => manageContractorsFacadeStub },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(RelationshipDetailsComponent);
    component = fixture.componentInstance;
    component.rowData = mockContractorList;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('getTranslation', () => {
    const cases = [
      {
        status: ContractorStatusEnum.Approved,
        expectedTranslation: 'approved',
      },
      {
        status: ContractorStatusEnum.Pending,
        expectedTranslation: 'pending',
      },
      {
        status: ContractorStatusEnum.NeedPriceFile,
        expectedTranslation: 'needPriceFile',
      },
      {
        status: ContractorStatusEnum.Rejected,
        expectedTranslation: 'rejected',
      },
      {
        status: 'Unknown',
        expectedTranslation: 'unknown',
      },
    ];

    cases.forEach((testData) => {
      it(`should display the correct translation key for status : ${testData.status}`, () => {
        const fixture = TestBed.createComponent(RelationshipDetailsComponent);
        const component = fixture.componentInstance;
        spyOn(component, 'getTranslation').and.callThrough();
        const result = component.getTranslation(testData.status);
        expect(result).toEqual(testData.expectedTranslation);
      });
    });
  });

  describe('getAccordianHeaderTranslation', () => {
    const cases = [
      {
        index: 0,
        expectedTranslation: 'contractorDetails',
      },
      {
        index: 1,
        expectedTranslation: 'branchDetails',
      },
      {
        index: 2,
        expectedTranslation: 'pointofContact',
      },
      {
        index: 12,
        expectedTranslation: 'unknown',
      },
    ];

    cases.forEach((testData) => {
      it(`should display the correct translation key for index ${testData.index}`, () => {
        const fixture = TestBed.createComponent(RelationshipDetailsComponent);
        const component = fixture.componentInstance;
        spyOn(component, 'getAccordianHeaderTranslation').and.callThrough();
        const result = component.getAccordianHeaderTranslation(testData.index);

        expect(result).toEqual(testData.expectedTranslation);
      });
    });
  });

  describe('getImageUrl', () => {
    const basPath = '/assets/images/';
    const cases = [
      {
        index: 0,
        expectedUrl: basPath + 'user.svg',
      },
      {
        index: 1,
        expectedUrl: basPath + 'location.svg',
      },
      {
        index: 2,
        expectedUrl: basPath + 'contact.svg',
      },
    ];

    cases.forEach((testData) => {
      it(`should get the correct image url for index ${testData.index}`, () => {
        const fixture = TestBed.createComponent(RelationshipDetailsComponent);
        const component = fixture.componentInstance;
        spyOn(component, 'getImageUrl').and.callThrough();
        const result = component.getImageUrl(testData.index);

        expect(result).toEqual(testData.expectedUrl);
      });
    });
  });

  describe('getClass', () => {
    const cases = [
      {
        status: ContractorStatusEnum.Approved,
        expectedClass: 'relationship-details-approved',
      },
      {
        status: ContractorStatusEnum.Pending,
        expectedClass: 'relationship-details-pending',
      },
      {
        status: ContractorStatusEnum.NeedPriceFile,
        expectedClass: 'relationship-details-needpricefile',
      },
      {
        status: ContractorStatusEnum.Rejected,
        expectedClass: 'relationship-details-rejected',
      },
    ];

    cases.forEach((testData) => {
      it(`should get the correct class for status ${testData.status}`, () => {
        const fixture = TestBed.createComponent(RelationshipDetailsComponent);
        const component = fixture.componentInstance;
        spyOn(component, 'getStatusColorClass').and.callThrough();
        const result = component.getStatusColorClass(testData.status);

        expect(result).toEqual(testData.expectedClass);
      });
    });

    it('invalid status should display as Unknown', () => {
      const fixture = TestBed.createComponent(RelationshipDetailsComponent);
      const component = fixture.componentInstance;
      spyOn(component, 'getTranslation').and.callThrough();
      const result = component.getTranslation('None');

      expect(result).toEqual('unknown');
    });
  });
});

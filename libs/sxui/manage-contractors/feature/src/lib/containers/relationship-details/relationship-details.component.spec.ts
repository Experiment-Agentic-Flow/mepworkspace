import { ComponentFixture, fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { provideTranslocoLocale, TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { DxAccordionModule, DxScrollViewModule } from 'devextreme-angular';
import { MockComponent, MockModule, MockService } from 'ng-mocks';
import { RelationshipDetailsComponent } from './relationship-details.component';
import { ChipComponent } from '@hcworkspace/shared/user-interface/mep-chips';
import {
  Contractor,
  DistributorContactModel,
  RelationshipStatusEnum,
} from '@hcworkspace/sxui/manage-contractors/model';
import { ManageContractorsFacade } from '@hcworkspace/sxui/manage-contractors/data-access';
import { EMPTY, of, Subject } from 'rxjs';
import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { Paginated } from '@hcworkspace/shared/content/distributor/management/model';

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
  } as Contractor;

  const mockDistributorContacts = [
    {
      attachAnalysisToNotification: true,
      id: 'testDistributor1',
      notifyOfRequests: true,
      distributorUser: {
        id: 1,
        name: 'User Name 1',
      },
    },
  ] as DistributorContactModel[];

  const mockUser = {
    userName: 'User Name 1',
    notificationFlag: true,
    attachmentFlag: true,
    imageSrc: '/assets/images/profile.svg',
    distributorContactId: 'testDistributor1',
  };

  const mockPaginatedDistributorContacts = {
    items: [...mockDistributorContacts],
    itemCount: 2,
    totalPages: 1,
    totalItems: 2,
    pageNumber: 1,
    pageSize: 100,
  } as Paginated<DistributorContactModel>;

  beforeEach(waitForAsync(() => {
    const manageContractorsFacadeStub = MockService(ManageContractorsFacade, {
      openAssignPopUp: () => {},
      closeAssignPopUp: () => {},
      openUploadPopUp: () => {},
      closeUploadPopUp: () => {},
      loadDistributorContacts: () => {},
      getDistributorContacts$: EMPTY,
      isLoadDistributorContactsSuccess$: EMPTY,
      isLoadDistributorContactFailure$: EMPTY,
    });
    TestBed.configureTestingModule({
      declarations: [RelationshipDetailsComponent, MockComponent(ChipComponent)],
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
        MockModule(DxScrollViewModule),
        MockModule(DxAccordionModule),
      ],
      providers: [
        { provide: ManageContractorsFacade, useFactory: () => manageContractorsFacadeStub },
        provideTranslocoLocale(),
        provideZoneChangeDetection(),
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA],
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
        status: RelationshipStatusEnum.Approved,
        expectedTranslation: 'approved',
      },
      {
        status: RelationshipStatusEnum.Pending,
        expectedTranslation: 'pending',
      },
      {
        status: RelationshipStatusEnum.Rejected,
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
        status: RelationshipStatusEnum.Approved,
        expectedClass: 'relationship-details-approved',
      },
      {
        status: RelationshipStatusEnum.Pending,
        expectedClass: 'relationship-details-contractorrequested',
      },
      {
        status: RelationshipStatusEnum.Rejected,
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

  describe('isLoadDistributorContactsSuccess$', () => {
    it('should hide spinner and set list of contacts', () => {
      const manageContractorsFacade = TestBed.inject(ManageContractorsFacade);
      manageContractorsFacade.getDistributorContacts$ = of(mockPaginatedDistributorContacts);
      const fixture = TestBed.createComponent(RelationshipDetailsComponent);
      const component = fixture.componentInstance;
      component.rowData = mockContractorList;

      component.ngOnInit();
      expect(component.assignedContacts).toEqual([jasmine.objectContaining(mockUser)]);
      expect(component.showSpinner).toBe(false);
    });
  });

  describe('isLoadDistributorContactFailure$', () => {
    it('should update showSpinner, when loading of the users fails', fakeAsync(() => {
      let isLoadDistributorContactFailure$: Subject<any> = new Subject<any>();

      const manageContractorsFacade = TestBed.inject(ManageContractorsFacade);

      manageContractorsFacade.isLoadDistributorContactFailure$ = isLoadDistributorContactFailure$.asObservable();
      component.ngOnInit();
      isLoadDistributorContactFailure$.next({ errorMessage: 'error' });
      tick();

      expect(component.showSpinner).toBe(false);
    }));
  });
});

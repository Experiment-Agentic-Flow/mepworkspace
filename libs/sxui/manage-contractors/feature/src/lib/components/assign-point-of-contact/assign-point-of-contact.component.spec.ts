import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { ManageContractorsFacade } from '@hcworkspace/sxui/manage-contractors/data-access';
import { Contractor, ContractorStatusEnum, DistributorContactModel } from '@hcworkspace/sxui/manage-contractors/model';
import { MockService } from 'ng-mocks';
import { EMPTY, of, Subject } from 'rxjs';

import { AssignPointOfContactComponent } from './assign-point-of-contact.component';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA } from '@angular/core';
import { Paginated } from '@hcworkspace/shared/content/distributor/management/model';

describe('AssignPointOfContactComponent', () => {
  let component: AssignPointOfContactComponent;
  let fixture: ComponentFixture<AssignPointOfContactComponent>;

  const statusMockData = [
    {
      status: ContractorStatusEnum.Approved,
      expectedValue: 'approved'
    },
    {
      status: ContractorStatusEnum.Pending,
      expectedValue: 'pending'
    },
    {
      status: ContractorStatusEnum.NeedPriceFile,
      expectedValue: 'pricefile'
    },
    {
      status: ContractorStatusEnum.Rejected,
      expectedValue: 'rejected'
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
        imageSrc: '/assets/images/profile.svg'
      },
      {
        userName: 'User Name 2',
        notificationFlag: true,
        attachmentFlag: true,
        id: 2,
        imageSrc: '/assets/images/profile.svg'
      }
    ]
  };

  const mockAssignedContacts = [{
    userName: 'User Name 1',
    notificationFlag: true,
    attachmentFlag: true,
    id: 1,
    imageSrc: '/assets/images/profile.svg'
  }, {
    userName: 'User Name 2',
    notificationFlag: true,
    attachmentFlag: true,
    id: 2,
    imageSrc: '/assets/images/profile.svg'
  }];

  const mockDistributorContactWithAssignedUser = [{
    userName: 'User Name 1',
    notificationFlag: true,
    attachmentFlag: true,
    id: 1,
    imageSrc: '/assets/images/profile.svg',
    distributorUser: {
      id: 1,
      name: 'User Name 1'
    }
  }, {
    userName: 'User Name 1',
    notificationFlag: true,
    attachmentFlag: true,
    id: 1231233,
    imageSrc: '/assets/images/profile.svg',
    distributorUser: {
      id: 2,
      name: 'User Name 2'
    }
  }];

  const mockPaginatedDistributorContacts = {
    items: [...mockAssignedContacts],
    itemCount: 2,
    totalPages: 1,
    totalItems: 2,
    pageNumber: 1,
    pageSize: 100
  } as Paginated<DistributorContactModel>;

  const mockDistributorContactsWithAssignedUser = {
    items: [mockDistributorContactWithAssignedUser[0], mockDistributorContactWithAssignedUser[1]],
    itemCount: 2,
    totalPages: 1,
    totalItems: 2,
    pageNumber: 1,
    pageSize: 100
  } as Paginated<DistributorContactModel>;

  const mockPaginatedDistributorUsers = {
    items: [mockAssignedContacts[0]],
    itemCount: 2,
    totalPages: 1,
    totalItems: 2,
    pageNumber: 1,
    pageSize: 100
  } as Paginated<DistributorContactModel>;

  beforeEach(async () => {
    const manageContractorsFacadeStub = MockService(ManageContractorsFacade, {
      openAssignPopUp: () => {
      },
      closeAssignPopUp: () => {
      },
      loadDistributorUsers: () => {
      },
      loadDistributorContacts: () => {
      },
      assignPopupData$: EMPTY,
      getAllRelationships$: EMPTY,
      getDistributorUsers$: EMPTY,
      getDistributorContacts$: EMPTY,
      isLoadDistributorUsersFailure$: EMPTY,
      isUpdateDistributorContactsSuccess$: EMPTY,
      isUpdateDistributorContactsFailure$: EMPTY
    });

    const toastServiceStub = MockService(MepToastService, {
      success: () => {
      },
      error: () => {
      }
    });

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],
      declarations: [AssignPointOfContactComponent],
      providers: [{
        provide: ManageContractorsFacade,
        useFactory: () => manageContractorsFacadeStub
      }, { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: MepToastService, useFactory: () => toastServiceStub }],
      schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA]
    }).compileComponents();

    fixture = TestBed.createComponent(AssignPointOfContactComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('onGettingupdatedUserList', () => {
    it('should get updated User List', () => {
      const fixture = TestBed.createComponent(AssignPointOfContactComponent);
      const component = fixture.componentInstance;
      component.users = mockAssignedContacts;
      component.updatedUserList(component.users);
    });
  });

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

  describe('isNewlyAddedContacts', () => {
    it('should return newly added contacts', () => {
      component.assignedContactsCopy = mockAssignedContacts;

      const selectedUserNotInAssignedContacts = {
        userName: 'User Name 3',
        notificationFlag: true,
        attachmentFlag: true,
        id: 3,
        imageSrc: '/assets/images/profile.svg'
      };

      component.selectedUsers = [...mockAssignedContacts, selectedUserNotInAssignedContacts];

      const newlyAddedContacts = component.isNewlyAddedContacts;

      expect(newlyAddedContacts).toEqual([selectedUserNotInAssignedContacts]);
    });
  });

  describe('ngOnInit', () => {
    it('should trigger load distributor users and contacts on assignPopupData$ emission', () => {
      const manageContractorsFacade = TestBed.inject(ManageContractorsFacade);
      manageContractorsFacade.assignPopupData$ = of(mockData);

      const fixture = TestBed.createComponent(AssignPointOfContactComponent);
      fixture.detectChanges();
      spyOn(manageContractorsFacade, 'loadDistributorUsers');
      spyOn(manageContractorsFacade, 'loadDistributorContacts');

      component.ngOnInit();

      expect(component.assignPopupData).toEqual(mockData);
      expect(manageContractorsFacade.loadDistributorUsers).toHaveBeenCalledWith(component.paginationConfig.page, component.paginationConfig.pageSize);
      expect(manageContractorsFacade.loadDistributorContacts).toHaveBeenCalledWith(component.paginationConfig.page, component.paginationConfig.pageSize, mockData.relationshipId);
      expect(component.showSpinner).toBeTruthy();
    });

    it('should update pagination per page based on total and trigger load users', () => {
      const manageContractorsFacade = TestBed.inject(ManageContractorsFacade);
      component.paginationConfig.pageSize = 1;
      manageContractorsFacade.getDistributorUsers$ = of(mockPaginatedDistributorUsers);
      manageContractorsFacade.getDistributorContacts$ = of(mockPaginatedDistributorContacts);

      const fixture = TestBed.createComponent(AssignPointOfContactComponent);
      fixture.detectChanges();

      spyOn(manageContractorsFacade, 'loadDistributorUsers');

      component.ngOnInit();


      expect(component.paginationConfig.pageSize).toEqual(mockPaginatedDistributorUsers.totalItems);

      expect(manageContractorsFacade.loadDistributorUsers).toHaveBeenCalledWith(component.paginationConfig.page, mockPaginatedDistributorUsers.totalItems);
    });

    it('should assign distributor users as empty array if no data at all', () => {
      const manageContractorsFacade = TestBed.inject(ManageContractorsFacade);
      manageContractorsFacade.getDistributorUsers$ = of(null);
      manageContractorsFacade.getDistributorContacts$ = of(null);

      const fixture = TestBed.createComponent(AssignPointOfContactComponent);

      fixture.detectChanges();

      component.ngOnInit();
      expect(component.users).toEqual([]);
    });

    it('should assign distributor users as empty array', () => {
      const manageContractorsFacade = TestBed.inject(ManageContractorsFacade);
      manageContractorsFacade.getDistributorUsers$ = of(null);
      manageContractorsFacade.getDistributorContacts$ = of(mockPaginatedDistributorContacts);

      const fixture = TestBed.createComponent(AssignPointOfContactComponent);

      fixture.detectChanges();

      component.ngOnInit();
      expect(component.users).toEqual([]);
    });

    it('should set assigned users ids', () => {
      const manageContractorsFacade = TestBed.inject(ManageContractorsFacade);
      manageContractorsFacade.getDistributorUsers$ = of(mockPaginatedDistributorUsers);
      manageContractorsFacade.getDistributorContacts$ = of(mockDistributorContactsWithAssignedUser);

      const fixture = TestBed.createComponent(AssignPointOfContactComponent);

      fixture.detectChanges();

      component.ngOnInit();

      expect(component.users).toEqual(mockPaginatedDistributorUsers.items);
      expect(component.selectedUsersIds).toEqual([mockDistributorContactWithAssignedUser[0].distributorUser.id, mockDistributorContactWithAssignedUser[1].distributorUser.id]);
      expect(component.selectedUsers).toEqual(mockPaginatedDistributorUsers.items);
      expect(component.assignedContactsCopy).toEqual(mockPaginatedDistributorUsers.items);
    });
  });

  describe('isLoadDistributorUsersFailure$', () => {
    it('should update showSpinner and show success toast', fakeAsync(() => {
      let isLoadDistributorUsersFailure$: Subject<any> = new Subject<any>;

      const manageContractorsFacade = TestBed.inject(ManageContractorsFacade);

      manageContractorsFacade.isLoadDistributorUsersFailure$ = isLoadDistributorUsersFailure$.asObservable();
      const toastService = TestBed.inject(MepToastService);
      toastService.error = jasmine.createSpy('error');
      component.ngOnInit();
      isLoadDistributorUsersFailure$.next({ errorMessage: 'error' });
      tick();

      expect(component.showSpinner).toBe(false);
      expect(toastService.error).toHaveBeenCalledWith('error', null, 1200);
    }));
  });

  describe('isUpdateDistributorContactsSuccess$', () => {
    it('should update showSpinner and show success toast', fakeAsync(() => {
      let isUpdateDistributorContactsSuccess$: Subject<any> = new Subject<any>;

      const manageContractorsFacade = TestBed.inject(ManageContractorsFacade);

      manageContractorsFacade.isUpdateDistributorContactsSuccess$ = isUpdateDistributorContactsSuccess$.asObservable();
      const toastService = TestBed.inject(MepToastService);
      toastService.success = jasmine.createSpy('success');
      component.ngOnInit();
      isUpdateDistributorContactsSuccess$.next(true);
      tick();

      expect(component.showSpinner).toBe(false);
      expect(toastService.success).toHaveBeenCalledWith('en.manageContractors.assignPointOfContactsDialog.assignPointOfContactsSuccess', null, 1200);
    }));
  });

  describe('isUpdateDistributorContactsFailure$', () => {
    it('should update showSpinner and show success toast', fakeAsync(() => {
      let isUpdateDistributorContactsFailure$: Subject<any> = new Subject<any>;

      const manageContractorsFacade = TestBed.inject(ManageContractorsFacade);

      manageContractorsFacade.isUpdateDistributorContactsFailure$ = isUpdateDistributorContactsFailure$.asObservable();
      const toastService = TestBed.inject(MepToastService);
      toastService.error = jasmine.createSpy('error');
      component.ngOnInit();
      isUpdateDistributorContactsFailure$.next(true);
      tick();

      expect(component.showSpinner).toBe(false);
      expect(toastService.error).toHaveBeenCalledWith('en.manageContractors.assignPointOfContactsDialog.assignPointOfContactsFailure', null, 1200);
    }));
  });

  describe('onSubmit', () => {
    it('should return if no newly added contacts', () => {
      const manageContractorsFacade = TestBed.inject(ManageContractorsFacade);
      const fixture = TestBed.createComponent(AssignPointOfContactComponent);

      fixture.detectChanges();

      component.selectedUsers = [];
      spyOn(manageContractorsFacade, 'updateDistributorContacts');

      component.onSubmit();
      expect(manageContractorsFacade.updateDistributorContacts).not.toHaveBeenCalled();
    });

    it('should call updateDistributorContacts if there are any selected users', () => {
      const manageContractorsFacade = TestBed.inject(ManageContractorsFacade);

      component.assignedContactsCopy = mockAssignedContacts;

      const selectedUserNotInAssignedContacts = {
        userName: 'User Name 3',
        notificationFlag: true,
        attachmentFlag: true,
        id: 3,
        imageSrc: '/assets/images/profile.svg'
      };

      component.selectedUsers = [...mockAssignedContacts, selectedUserNotInAssignedContacts];

      manageContractorsFacade.assignPopupData$ = of(mockData);

      spyOn(manageContractorsFacade, 'updateDistributorContacts');

      const fixture = TestBed.createComponent(AssignPointOfContactComponent);
      fixture.detectChanges();

      component.ngOnInit();

      component.onSubmit();

      component.isNewlyAddedContacts.forEach((val, index) => {
        expect(manageContractorsFacade.updateDistributorContacts).toHaveBeenCalledWith(component.isNewlyAddedContacts[index], mockData.relationshipId)
      })
    });
  });
});

import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { ManageContractorsFacade } from '@hcworkspace/sxui/manage-contractors/data-access';
import {
  Contractor,
  DistributorContactModel,
  DistributorSettings,
  DistributorUserModel,
  RelationshipStatusEnum,
} from '@hcworkspace/sxui/manage-contractors/model';
import { MockService } from 'ng-mocks';
import { EMPTY, of, Subject } from 'rxjs';

import { AssignPointOfContactComponent } from './assign-point-of-contact.component';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { Paginated } from '@hcworkspace/shared/content/distributor/management/model';
import { SelectionChangedEvent } from 'devextreme/ui/tag_box';

describe('AssignPointOfContactComponent', () => {
  let component: AssignPointOfContactComponent;
  let fixture: ComponentFixture<AssignPointOfContactComponent>;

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
    status: RelationshipStatusEnum.Pending,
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
    relationshipId: 'testRelationshipId',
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

  const mockAssignedContacts = [
    {
      userName: 'User Name 1',
      notificationFlag: true,
      attachmentFlag: true,
      id: 1,
      imageSrc: '/assets/images/profile.svg',
      distributorContactId: 'testDistributor1',
    },
    {
      userName: 'User Name 2',
      notificationFlag: true,
      attachmentFlag: true,
      id: 2,
      imageSrc: '/assets/images/profile.svg',
      distributorContactId: 'testDistributor2',
    },
  ];

  const mockDistributorContactWithAssignedUser = [
    {
      userName: 'User Name 1',
      notificationFlag: true,
      attachmentFlag: true,
      id: 1,
      imageSrc: '/assets/images/profile.svg',
      distributorUser: {
        id: 1,
        name: 'User Name 1',
      },
    },
    {
      userName: 'User Name 1',
      notificationFlag: true,
      attachmentFlag: true,
      id: 1231233,
      imageSrc: '/assets/images/profile.svg',
      distributorUser: {
        id: 2,
        name: 'User Name 2',
      },
    },
  ];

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
    {
      attachAnalysisToNotification: true,
      id: 'testDistributor2',
      notifyOfRequests: true,
      distributorUser: {
        id: 2,
        name: 'User Name 2',
      },
    },
  ] as DistributorContactModel[];

  const mockPaginatedDistributorContacts = {
    items: [...mockDistributorContacts],
    itemCount: 2,
    totalPages: 1,
    totalItems: 2,
    pageNumber: 1,
    pageSize: 100,
  } as Paginated<DistributorContactModel>;

  const mockPaginatedDistributorUsers = {
    items: [mockAssignedContacts[0]],
    itemCount: 2,
    totalPages: 1,
    totalItems: 2,
    pageNumber: 1,
    pageSize: 100,
  } as Paginated<DistributorUserModel>;

  beforeEach(async () => {
    const manageContractorsFacadeStub = MockService(ManageContractorsFacade, {
      openAssignPopUp: () => {},
      closeAssignPopUp: () => {},
      loadDistributorUsers: () => {},
      loadDistributorContacts: () => {},
      updateRelationshipDetails: () => {},
      assignPopupData$: EMPTY,
      getAllRelationships$: EMPTY,
      getDistributorUsers$: EMPTY,
      getDistributorContacts$: EMPTY,
      isLoadDistributorUsersFailure$: EMPTY,
      isUpdateDistributorContactsSuccess$: EMPTY,
      isUpdateDistributorContactsFailure$: EMPTY,
      isLoadDistributorContactFailure$: EMPTY,
      isDeleteDistributorContactSuccess$: EMPTY,
      isUpdateDistributorContactSuccess$: EMPTY,
      isUpdatedRelationshipDetailsSuccess$: EMPTY,
      isUpdatedRelationshipDetailsFailure$: EMPTY,
    });

    const toastServiceStub = MockService(MepToastService, {
      success: () => {},
      error: () => {},
    });

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      declarations: [AssignPointOfContactComponent],
      providers: [
        {
          provide: ManageContractorsFacade,
          useFactory: () => manageContractorsFacadeStub,
        },
        { provide: MepToastService, useFactory: () => toastServiceStub },
        provideZoneChangeDetection(),
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(AssignPointOfContactComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('getStatus', () => {
    statusMockData.forEach((testData) => {
      it(`should get the class for status : ${testData.status}`, () => {
        const fixture = TestBed.createComponent(AssignPointOfContactComponent);
        const component = fixture.componentInstance;
        spyOn(component, 'getStatus').and.callThrough();
        const result = component.getStatus(testData.status);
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
      component.assignedUsersCopy = mockAssignedContacts;

      const selectedUserNotInAssignedContacts = {
        userName: 'User Name 3',
        notificationFlag: true,
        attachmentFlag: true,
        id: 3,
        imageSrc: '/assets/images/profile.svg',
      };

      component.pointOfContactList = [...mockAssignedContacts, selectedUserNotInAssignedContacts];

      const newlyAddedContacts = component.newlyAddedContacts;

      expect(newlyAddedContacts).toEqual([selectedUserNotInAssignedContacts]);
    });
  });

  describe('changedContacts', () => {
    it('should return all pointOfContactList if assignedUsersCopy is empty', () => {
      component.assignedUsersCopy = [];

      const result = component.changedContacts;

      expect(result).toEqual(component.pointOfContactList);
    });

    it('should return only changed contacts when assignedUsersCopy is not empty', () => {
      component.assignedUsersCopy = mockAssignedContacts;

      const changedUser: DistributorUserModel = {
        userName: 'User Name 1',
        notificationFlag: !mockAssignedContacts[0].notificationFlag,
        attachmentFlag: !mockAssignedContacts[0].attachmentFlag,
        id: 1,
        imageSrc: '/assets/images/profile.svg',
      };

      component.pointOfContactList = [...mockAssignedContacts, changedUser];

      const result = component.changedContacts;

      expect(result).toEqual([changedUser]);
    });

    it('should return empty array when no changes are detected', () => {
      component.assignedUsersCopy = mockAssignedContacts;

      component.pointOfContactList = [...mockAssignedContacts];

      const result = component.changedContacts;

      expect(result).toEqual([]);
    });

    it('should return contacts with notificationFlag or attachmentFlag when assignedUsersCopy is empty', () => {
      component.assignedUsersCopy = [];

      const userWithFlags: DistributorUserModel = {
        userName: 'User Name 1',
        notificationFlag: false,
        attachmentFlag: true,
        id: 1,
        imageSrc: '/assets/images/profile.svg',
      };

      component.pointOfContactList = [userWithFlags];

      const result = component.changedContacts;

      expect(result).toEqual([userWithFlags]);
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
      expect(manageContractorsFacade.loadDistributorUsers).toHaveBeenCalledWith(
        component.paginationConfig.page,
        component.paginationConfig.pageSize
      );
      expect(manageContractorsFacade.loadDistributorContacts).toHaveBeenCalledWith(
        component.paginationConfig.page,
        component.paginationConfig.pageSize,
        mockData.relationshipId
      );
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

      expect(manageContractorsFacade.loadDistributorUsers).toHaveBeenCalledWith(
        component.paginationConfig.page,
        mockPaginatedDistributorUsers.totalItems
      );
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
      manageContractorsFacade.getDistributorContacts$ = of(mockPaginatedDistributorContacts);

      const fixture = TestBed.createComponent(AssignPointOfContactComponent);

      fixture.detectChanges();

      component.ngOnInit();

      expect(component.selectedUsersIds).toEqual([
        mockDistributorContacts[0].distributorUser.id,
        mockDistributorContacts[1].distributorUser.id,
      ]);
    });

    it('should set assigned users with distributorContactId', () => {
      const manageContractorsFacade = TestBed.inject(ManageContractorsFacade);
      manageContractorsFacade.getDistributorUsers$ = of(mockPaginatedDistributorUsers);
      manageContractorsFacade.getDistributorContacts$ = of(mockPaginatedDistributorContacts);

      const fixture = TestBed.createComponent(AssignPointOfContactComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();
      component.ngOnInit();

      expect(component.users).toEqual([
        {
          ...mockPaginatedDistributorUsers.items[0],
        },
      ]);
    });
  });

  describe('isLoadDistributorUsersFailure$', () => {
    it('should update showSpinner and show success toast', fakeAsync(() => {
      let isLoadDistributorUsersFailure$: Subject<any> = new Subject<any>();

      const manageContractorsFacade = TestBed.inject(ManageContractorsFacade);

      manageContractorsFacade.isLoadDistributorUsersFailure$ = isLoadDistributorUsersFailure$.asObservable();
      component.ngOnInit();
      isLoadDistributorUsersFailure$.next({ errorMessage: 'error' });
      tick();

      expect(component.showSpinner).toBe(false);
    }));
  });

  describe('isUpdateDistributorContactsSuccess$', () => {
    it('should update showSpinner and show success toast when no updated contacts and no deleted users', fakeAsync(() => {
      let isUpdateDistributorContactsSuccess$: Subject<any> = new Subject<any>();

      const manageContractorsFacade = TestBed.inject(ManageContractorsFacade);

      manageContractorsFacade.isUpdateDistributorContactsSuccess$ = isUpdateDistributorContactsSuccess$.asObservable();
      const toastService = TestBed.inject(MepToastService);
      toastService.success = jasmine.createSpy('success');
      component.ngOnInit();
      isUpdateDistributorContactsSuccess$.next(true);
      tick();

      expect(component.showSpinner).toBe(false);
      expect(toastService.success).toHaveBeenCalledWith(
        'manageContractors.assignPointOfContactsDialog.updateContactsInformationSuccess',
        null,
        2000
      );
    }));

    it('should update showSpinner and show success toast no deleted users and updated and changed users are the same', fakeAsync(() => {
      let isUpdateDistributorContactsSuccess$: Subject<any> = new Subject<any>();

      const manageContractorsFacade = TestBed.inject(ManageContractorsFacade);

      manageContractorsFacade.isUpdateDistributorContactsSuccess$ = isUpdateDistributorContactsSuccess$.asObservable();
      const toastService = TestBed.inject(MepToastService);
      toastService.success = jasmine.createSpy('success');
      component.ngOnInit();
      component.newlyAddedUsersCopy = [mockAssignedContacts[0]];
      component.updatedUsersCopy = [mockAssignedContacts[0]];
      component.assignPopupData = mockData;
      component.relationshipStatus = RelationshipStatusEnum.Pending;
      isUpdateDistributorContactsSuccess$.next(true);
      component.relationshipStatusUpdated = false;
      tick();
      expect(component.showSpinner).toBe(false);
      expect(toastService.success).toHaveBeenCalledWith(
        'manageContractors.assignPointOfContactsDialog.updateContactsInformationSuccess',
        null,
        2000
      );
    }));

    it('should not show succcess toast, if relationship status changed and is in progress', fakeAsync(() => {
      let isUpdateDistributorContactsSuccess$: Subject<any> = new Subject<any>();

      const manageContractorsFacade = TestBed.inject(ManageContractorsFacade);

      manageContractorsFacade.isUpdateDistributorContactsSuccess$ = isUpdateDistributorContactsSuccess$.asObservable();
      const toastService = TestBed.inject(MepToastService);
      toastService.success = jasmine.createSpy('success');
      component.ngOnInit();
      component.newlyAddedUsersCopy = [mockAssignedContacts[0]];
      component.updatedUsersCopy = [mockAssignedContacts[0]];
      component.assignPopupData = mockData;
      component.relationshipStatus = RelationshipStatusEnum.Rejected;
      isUpdateDistributorContactsSuccess$.next(true);
      component.relationshipStatusUpdated = false;
      tick();

      expect(toastService.success).not.toHaveBeenCalled();
    }));
  });

  describe('isLoadDistributorContactFailure', () => {
    it('should update showSpinner when update distributor contacts failed', fakeAsync(() => {
      let isLoadDistributorContactFailure$: Subject<any> = new Subject<any>();

      const manageContractorsFacade = TestBed.inject(ManageContractorsFacade);

      manageContractorsFacade.isLoadDistributorContactFailure$ = isLoadDistributorContactFailure$.asObservable();
      component.ngOnInit();
      isLoadDistributorContactFailure$.next(true);
      tick();

      expect(component.showSpinner).toBe(false);
    }));
  });

  describe('isUpdateDistributorContactsFailure$', () => {
    it('should update showSpinner and show success toast', fakeAsync(() => {
      let isUpdateDistributorContactsFailure$: Subject<any> = new Subject<any>();

      const manageContractorsFacade = TestBed.inject(ManageContractorsFacade);

      manageContractorsFacade.isUpdateDistributorContactsFailure$ = isUpdateDistributorContactsFailure$.asObservable();
      const toastService = TestBed.inject(MepToastService);
      toastService.error = jasmine.createSpy('error');
      component.ngOnInit();
      isUpdateDistributorContactsFailure$.next(true);
      tick();

      expect(component.showSpinner).toBe(false);
      expect(toastService.error).toHaveBeenCalledWith(
        'manageContractors.assignPointOfContactsDialog.updateContactsInformationFailure',
        null,
        2000
      );
    }));
  });

  describe('isDeleteDistributorContactSuccess$', () => {
    it('should close popup and show success toast, if contact was successfully updated', fakeAsync(() => {
      let isDeleteDistributorContactSuccess$: Subject<any> = new Subject<any>();

      const manageContractorsFacade = TestBed.inject(ManageContractorsFacade);

      manageContractorsFacade.isDeleteDistributorContactSuccess$ = isDeleteDistributorContactSuccess$.asObservable();
      const toastService = TestBed.inject(MepToastService);
      toastService.success = jasmine.createSpy('success');
      const popupCloseSpy = spyOn(component, 'onAssignPopUpClose');
      component.ngOnInit();
      isDeleteDistributorContactSuccess$.next(true);
      tick();

      component.updatedUsersCopy = [];
      component.newlyAddedUsersCopy = [];

      expect(component.showSpinner).toBe(false);
      expect(popupCloseSpy).toHaveBeenCalled();
      expect(toastService.success).toHaveBeenCalledWith(
        'manageContractors.assignPointOfContactsDialog.updateContactsInformationSuccess',
        null,
        2000
      );
    }));

    it('should not do anything if update relationship status is in progress', fakeAsync(() => {
      let isDeleteDistributorContactSuccess$: Subject<any> = new Subject<any>();

      const manageContractorsFacade = TestBed.inject(ManageContractorsFacade);

      manageContractorsFacade.isDeleteDistributorContactSuccess$ = isDeleteDistributorContactSuccess$.asObservable();
      const toastService = TestBed.inject(MepToastService);
      toastService.success = jasmine.createSpy('success');
      const popupCloseSpy = spyOn(component, 'onAssignPopUpClose');
      component.ngOnInit();
      component.assignPopupData = mockData;
      component.relationshipStatus = RelationshipStatusEnum.Rejected;
      component.updatedUsersCopy = [];
      component.newlyAddedUsersCopy = [];

      isDeleteDistributorContactSuccess$.next(true);
      tick();

      expect(popupCloseSpy).not.toHaveBeenCalled();
      expect(toastService.success).not.toHaveBeenCalled();
    }));
  });

  describe('isUpdateDistributorContactSuccess$', () => {
    it('should close popup and show success toast, if contact was successfully deleted', fakeAsync(() => {
      let isUpdateDistributorContactSuccess$: Subject<any> = new Subject<any>();

      const manageContractorsFacade = TestBed.inject(ManageContractorsFacade);

      manageContractorsFacade.isUpdateDistributorContactSuccess$ = isUpdateDistributorContactSuccess$.asObservable();
      const toastService = TestBed.inject(MepToastService);
      toastService.success = jasmine.createSpy('success');
      const popupCloseSpy = spyOn(component, 'onAssignPopUpClose');
      component.ngOnInit();
      isUpdateDistributorContactSuccess$.next(true);
      tick();

      component.updatedUsersCopy = [];
      component.newlyAddedUsersCopy = [];

      expect(component.showSpinner).toBe(false);
      expect(popupCloseSpy).toHaveBeenCalled();
      expect(toastService.success).toHaveBeenCalledWith(
        'manageContractors.assignPointOfContactsDialog.updateContactsInformationSuccess',
        null,
        2000
      );
    }));

    it('should not do anything if update relationship status is in progress', fakeAsync(() => {
      let isUpdateDistributorContactSuccess$: Subject<any> = new Subject<any>();

      const manageContractorsFacade = TestBed.inject(ManageContractorsFacade);

      manageContractorsFacade.isUpdateDistributorContactSuccess$ = isUpdateDistributorContactSuccess$.asObservable();
      const toastService = TestBed.inject(MepToastService);
      toastService.success = jasmine.createSpy('success');
      const popupCloseSpy = spyOn(component, 'onAssignPopUpClose');
      component.ngOnInit();
      component.assignPopupData = mockData;
      component.relationshipStatus = RelationshipStatusEnum.Rejected;

      component.deletedUsers = [];
      component.updatedUsersCopy = [];
      component.newlyAddedUsersCopy = [];

      isUpdateDistributorContactSuccess$.next(true);
      tick();

      expect(popupCloseSpy).not.toHaveBeenCalled();
      expect(toastService.success).not.toHaveBeenCalled();
    }));
  });

  describe('onSubmit', () => {
    let manageContractorsFacade: ManageContractorsFacade;

    beforeEach(() => {
      fixture = TestBed.createComponent(AssignPointOfContactComponent);
      component = fixture.componentInstance;
      manageContractorsFacade = TestBed.inject(ManageContractorsFacade);
    });

    it('should call updateDistributorContacts if there are any selected users', () => {
      component.assignedUsersCopy = mockAssignedContacts;

      const selectedUserNotInAssignedContacts = {
        userName: 'User Name 3',
        notificationFlag: true,
        attachmentFlag: true,
        id: 3,
        imageSrc: '/assets/images/profile.svg',
      };

      component.pointOfContactList = [...mockAssignedContacts, selectedUserNotInAssignedContacts];

      manageContractorsFacade.assignPopupData$ = of(mockData);

      spyOn(manageContractorsFacade, 'updateDistributorContacts');

      fixture.detectChanges();

      component.ngOnInit();

      component.onSubmit();

      component.newlyAddedContacts.forEach((val, index) => {
        expect(manageContractorsFacade.updateDistributorContacts).toHaveBeenCalledWith(
          component.newlyAddedContacts[index],
          mockData.relationshipId
        );
      });
    });

    it('should call deleteDistributorContact if there are any selected users', () => {
      component.assignedUsersCopy = mockAssignedContacts;
      component.pointOfContactList = [...mockAssignedContacts];
      component.deletedUsers = [...mockAssignedContacts];

      manageContractorsFacade.assignPopupData$ = of(mockData);

      spyOn(manageContractorsFacade, 'deleteDistributorContact');

      fixture.detectChanges();

      component.ngOnInit();

      component.onSubmit();

      expect(manageContractorsFacade.deleteDistributorContact).toHaveBeenCalledWith([
        mockAssignedContacts[0].distributorContactId,
        mockAssignedContacts[1].distributorContactId,
      ]);
    });

    it('should call updateDistributorContacts if there are any changed users', () => {
      component.assignedUsersCopy = mockAssignedContacts;

      component.pointOfContactList = [...mockAssignedContacts];

      manageContractorsFacade.assignPopupData$ = of(mockData);

      spyOn(manageContractorsFacade, 'updateDistributorContacts');

      fixture.detectChanges();

      component.ngOnInit();

      component.onSubmit();

      component.newlyAddedContacts.forEach((val, index) => {
        expect(manageContractorsFacade.updateDistributorContacts).toHaveBeenCalledWith(
          component.newlyAddedContacts[index],
          mockData.relationshipId
        );
      });
    });

    it('should call updateDistributorContact for each changed contact with different attachmentFlag', () => {
      component.assignedUsersCopy = mockAssignedContacts;
      component.pointOfContactList = [...mockAssignedContacts];

      const changedUser: DistributorUserModel = {
        userName: 'User Name 1',
        notificationFlag: !mockAssignedContacts[0].notificationFlag,
        attachmentFlag: !mockAssignedContacts[0].attachmentFlag,
        id: 1,
        imageSrc: '/assets/images/profile.svg',
        distributorContactId: 'testDistributor1',
      };

      component.pointOfContactList.push(changedUser);

      spyOn(manageContractorsFacade, 'updateDistributorContact');

      component.onSubmit();
      expect(manageContractorsFacade.updateDistributorContact).toHaveBeenCalledWith([
        {
          contactId: 'testDistributor1',
          operation: { op: 'replace', value: 'False', path: '/details/AttachAnalysisToNotification' },
        },
        {
          contactId: 'testDistributor1',
          operation: { op: 'replace', value: 'False', path: '/details/NotifyOfRequests' },
        },
      ]);
    });

    it('should not call updateDistributorContact if no changes in attachmentFlag or notificationFlag', () => {
      component.assignedUsersCopy = mockAssignedContacts;
      component.pointOfContactList = [...mockAssignedContacts];

      const unchangedUser: DistributorUserModel = {
        userName: 'User Name 1',
        notificationFlag: mockAssignedContacts[0].notificationFlag,
        attachmentFlag: mockAssignedContacts[0].attachmentFlag,
        id: 1,
        imageSrc: '/assets/images/profile.svg',
        distributorContactId: 'testDistributor1',
      };

      component.pointOfContactList.push(unchangedUser);

      spyOn(manageContractorsFacade, 'updateDistributorContact');

      component.onSubmit();

      expect(manageContractorsFacade.updateDistributorContact).not.toHaveBeenCalled();
    });

    it('should call updateRelationshipStatus if status changed', () => {
      component.relationshipStatus = RelationshipStatusEnum.Rejected;

      component.assignPopupData = mockData;

      spyOn(component, 'updateRelationshipStatus');

      fixture.detectChanges();

      component.ngOnInit();

      component.onSubmit();

      expect(component.updateRelationshipStatus).toHaveBeenCalled();
    });
  });

  describe('prepareOperationsObject', () => {
    it('should return an object with op: "replace", value: "False", and path based on the input setting when value is false', () => {
      const manageContractorsFacade = TestBed.inject(ManageContractorsFacade);
      manageContractorsFacade.assignPopupData$ = of(mockData);

      const fixture = TestBed.createComponent(AssignPointOfContactComponent);

      spyOn(manageContractorsFacade, 'updateRelationshipDetails');

      fixture.detectChanges();

      component.ngOnInit();

      component.relationshipStatus = RelationshipStatusEnum.Pending;
      component.updateRelationshipStatus();

      const action = {
        op: 'add',
        path: '/Status',
        value: RelationshipStatusEnum.Pending,
      };

      expect(manageContractorsFacade.updateRelationshipDetails).toHaveBeenCalledWith(mockData.relationshipId, [action]);
    });
  });

  describe('prepareOperationsObject', () => {
    it('should return an object with op: "replace", value: "True", and path based on the input setting when value is true', () => {
      const component = TestBed.createComponent(AssignPointOfContactComponent).componentInstance;

      const result = component.prepareOperationsObject(DistributorSettings.NotifyOfRequests, true);

      expect(result).toEqual({
        op: 'replace',
        value: 'True',
        path: `/details/${DistributorSettings.NotifyOfRequests}`,
      });
    });

    it('should return an object with op: "replace", value: "False", and path based on the input setting when value is false', () => {
      const component = TestBed.createComponent(AssignPointOfContactComponent).componentInstance;

      const result = component.prepareOperationsObject(DistributorSettings.AttachAnalysisToNotification, false);

      expect(result).toEqual({
        op: 'replace',
        value: 'False',
        path: `/details/${DistributorSettings.AttachAnalysisToNotification}`,
      });
    });
  });

  describe('onUserDelete', () => {
    beforeEach(() => {
      fixture = TestBed.createComponent(AssignPointOfContactComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    });

    it('should delete user and update related properties', () => {
      const userIdToDelete = 1;

      component.pointOfContactList = [...mockAssignedContacts];
      component.selectedUsers = [...mockAssignedContacts];
      component.selectedUsersIds = mockAssignedContacts.map((user) => user.id);

      component.onUserDelete(userIdToDelete);

      expect(component.pointOfContactList.some((user) => user.id === userIdToDelete)).toBeFalse();
      expect(component.selectedUsers.some((user) => user.id === userIdToDelete)).toBeFalse();
      expect(component.selectedUsersIds.includes(userIdToDelete)).toBeFalse();
    });

    it('should add deleted user to deletedUsers if assignedUsersCopy is not empty', () => {
      const userIdToDelete = 1;

      component.pointOfContactList = [...mockAssignedContacts];
      component.selectedUsers = [...mockAssignedContacts];
      component.selectedUsersIds = mockAssignedContacts.map((user) => user.id);
      component.assignedUsersCopy = [...mockAssignedContacts];

      component.onUserDelete(userIdToDelete);

      const deletedUser = mockAssignedContacts.find((user) => user.id === userIdToDelete);
      expect(component.deletedUsers.includes(deletedUser)).toBeTrue();
    });

    it('should not add deleted user to deletedUsers if assignedUsersCopy is empty', () => {
      const userIdToDelete = 1;

      component.pointOfContactList = [...mockAssignedContacts];
      component.selectedUsers = [...mockAssignedContacts];
      component.selectedUsersIds = mockAssignedContacts.map((user) => user.id);
      component.assignedUsersCopy = [];

      component.onUserDelete(userIdToDelete);

      const deletedUser = mockAssignedContacts.find((user) => user.id === userIdToDelete);
      expect(component.deletedUsers.includes(deletedUser)).toBeFalse();
    });

    it('should not add deleted user to deletedUsers if assignedUsersCopy is not empty and user is already present', () => {
      const userIdToDelete = 1;

      component.pointOfContactList = [...mockAssignedContacts];
      component.selectedUsers = [...mockAssignedContacts];
      component.selectedUsersIds = mockAssignedContacts.map((user) => user.id);
      component.assignedUsersCopy = [...mockAssignedContacts];

      const existingDeletedUser = {
        id: userIdToDelete,
        userName: 'User Name 1',
        notificationFlag: true,
        attachmentFlag: true,
        imageSrc: '/assets/images/profile.svg',
      };

      component.deletedUsers = [existingDeletedUser];

      component.onUserDelete(userIdToDelete);

      const deletedUser = mockAssignedContacts.find((user) => user.id === userIdToDelete);
      expect(component.deletedUsers.includes(deletedUser)).toBeFalse();
      expect(component.deletedUsers.length).toBe(1);
    });
  });

  describe('onUserSettingChange', () => {
    beforeEach(() => {
      fixture = TestBed.createComponent(AssignPointOfContactComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    });

    it('should update user settings in pointOfContactList', () => {
      const updatedUser: DistributorUserModel = mockAssignedContacts[0];

      component.pointOfContactList = [...mockAssignedContacts];

      component.onUserSettingChange(updatedUser);

      const userAfterUpdate = component.pointOfContactList.find((user) => user.id === updatedUser.id);
      expect(userAfterUpdate).toEqual(updatedUser);
    });

    it('should not update user settings for non-existent user in pointOfContactList', () => {
      const nonExistentUser: DistributorUserModel = {
        id: 999,
        userName: 'Non-existent User',
        notificationFlag: true,
        attachmentFlag: false,
        imageSrc: '/assets/images/profile.svg',
      };

      component.pointOfContactList = [...mockAssignedContacts];

      component.onUserSettingChange(nonExistentUser);

      const userAfterUpdate = component.pointOfContactList.find((user) => user.id === nonExistentUser.id);
      expect(userAfterUpdate).toBeUndefined();
    });
  });

  describe('onSelectionChange', () => {
    beforeEach(() => {
      fixture = TestBed.createComponent(AssignPointOfContactComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    });

    it('should add new items to pointOfContactList and update deletedUsers', () => {
      const addedUser: DistributorUserModel = mockAssignedContacts[0];

      component.pointOfContactList = [...mockAssignedContacts];
      component.deletedUsers = [...mockDistributorContactWithAssignedUser];

      component.onSelectionChange({
        component: undefined,
        element: undefined,
        addedItems: [addedUser],
        removedItems: [],
      });

      expect(component.pointOfContactList.includes(addedUser)).toBeTrue();
      expect(component.deletedUsers.some((contact) => contact.id === addedUser.id)).toBeFalse();
    });

    it('should add new items to pointOfContactList and update deletedUsers', () => {
      const addedUser: DistributorUserModel = {
        id: 999,
        userName: 'New User',
        notificationFlag: true,
        attachmentFlag: false,
        imageSrc: '/assets/images/profile.svg',
      };

      component.pointOfContactList = [...mockAssignedContacts];
      component.deletedUsers = [...mockDistributorContactWithAssignedUser];

      component.onSelectionChange({
        addedItems: [addedUser],
        removedItems: [],
        component: null,
        element: null,
      });

      expect(component.pointOfContactList.includes(addedUser)).toBeTrue();
      expect(component.deletedUsers.some((contact) => contact.id === addedUser.id)).toBeFalse();
    });

    it('should remove item from pointOfContactList', () => {
      component.pointOfContactList = [...mockAssignedContacts];

      const selectionChangedEvent: SelectionChangedEvent = {
        component: undefined,
        element: undefined,
        addedItems: [],
        removedItems: [mockAssignedContacts[0]],
      };

      component.onUserDelete(1);
      component.onSelectionChange(selectionChangedEvent);

      expect(component.pointOfContactList).toEqual([mockAssignedContacts[1]]);
    });
  });

  describe('isUpdatedRelationshipDetailsSuccess$', () => {
    it('should close popup and stop spinner, if relationship status was successfully updated', fakeAsync(() => {
      let isUpdatedRelationshipDetailsSuccess$: Subject<any> = new Subject<any>();

      const manageContractorsFacade = TestBed.inject(ManageContractorsFacade);

      manageContractorsFacade.isUpdatedRelationshipDetailsSuccess$ =
        isUpdatedRelationshipDetailsSuccess$.asObservable();
      manageContractorsFacade.assignPopupData$ = of(mockData);

      const popupCloseSpy = spyOn(component, 'onAssignPopUpClose');
      component.ngOnInit();
      isUpdatedRelationshipDetailsSuccess$.next(true);

      tick();

      component.updatedUsersCopy = [];
      component.newlyAddedUsersCopy = [];
      component.deletedUsers = [];

      expect(component.showSpinner).toBe(false);
      expect(popupCloseSpy).toHaveBeenCalled();
    }));
  });

  describe('isUpdatedRelationshipDetailsFailure$', () => {
    it('should update showSpinner, if update failed', fakeAsync(() => {
      let isUpdatedRelationshipDetailsFailure$: Subject<any> = new Subject<any>();

      const manageContractorsFacade = TestBed.inject(ManageContractorsFacade);

      manageContractorsFacade.isUpdatedRelationshipDetailsFailure$ =
        isUpdatedRelationshipDetailsFailure$.asObservable();
      component.ngOnInit();
      isUpdatedRelationshipDetailsFailure$.next(true);
      tick();

      expect(component.showSpinner).toBe(false);
    }));
  });
});

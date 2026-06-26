import {
  ContactResponse,
  ErpVendorResponse,
  Paginated,
  RelationshipStatus,
} from '@hcworkspace/shared/content/distributor/management/model';
import { provideZoneChangeDetection } from '@angular/core';
import { By } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { ComponentFixture, TestBed, fakeAsync, tick, waitForAsync } from '@angular/core/testing';
import { EMPTY, Subject, concat, of } from 'rxjs';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';

import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { DistributorsGridComponent } from './distributors-grid.component';
import { DistributorsGridConfig } from './configuration/distributors-grid.config';
import {
  ContractorIntegrationService,
  DistributorManagementFacade,
} from '@hcworkspace/shared/content/distributor/management/data-access';
import { defaultCreateToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { EditRelationshipComponent } from '../edit-relationship-dialog/edit-relationship-dialog.component';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { DISTRIBUTOR_MANAGEMENT_CONFIG, DistributorManagementConfig } from '../../tokens';

describe('DistributorsGridComponent', () => {
  let component: DistributorsGridComponent;
  let fixture: ComponentFixture<DistributorsGridComponent>;
  let mockContacts: Paginated<ContactResponse>;
  let mockErpVendorsResponse: Paginated<ErpVendorResponse>;
  let distributorConfig: DistributorManagementConfig;

  const setShowRelationsAdditionalColumns = (showRelationsAdditionalColumns: boolean) => {
    distributorConfig.showRelationsAdditionalColumns = showRelationsAdditionalColumns;
  };

  const setIsSendToERPEnabled = (isSendToERPEnabled: boolean) => {
    const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
    featureFlagsApi.featureFlagData$ = of({ SX_DEV_SendERP: isSendToERPEnabled } as any);
  };

  const mockRelationships = [
    {
      id: 'relationshipId-1',
      distributor: {
        id: 'distributor-1',
        name: 'example1',
        status: RelationshipStatus.Approved,
      },
    },
    {
      id: 'relationshipId-2',
      distributor: {
        id: 'distributor-1',
        name: 'example2',
        status: RelationshipStatus.Submitted,
      },
    },
  ];

  const mockResponse = {
    items: mockRelationships,
    itemCount: 3,
    totalPages: 1,
    totalItems: 3,
    pageNumber: 1,
    pageSize: 1,
  } as any;

  beforeEach(waitForAsync(() => {
    distributorConfig = {
      showRelationsAdditionalColumns: false,
      requestSupplierFromAddress: 'noreply@trimble.com',
      requestSupplierFromName: 'Trade Service',
      requestSupplierToAddress: 'supplier-pricing-new-distributor-requests-test-ug@trimble.com',
      requestSupplierToName: 'Supplier To Name',
    };

    const mockGridOptions = <MEPGridOptions>{
      columns: [{ dataField: 'distributorId' }],
      editing: {},
      noDataInfoGraphic: {},
    };

    mockContacts = {
      itemCount: 1,
      items: [
        {
          id: 'contact-1',
          relationshipId: 'relationshipId-1',
          email: 'email-1',
        },
      ] as ContactResponse[],
      pageNumber: 1,
      pageSize: 1,
      totalItems: 1,
      totalPages: 1,
    } as Paginated<ContactResponse>;

    mockErpVendorsResponse = {
      itemCount: 2,
      items: [
        {
          name: 'erpVendorName-1',
          erpVendorCode: 'erpVendorCode-1',
        },
        {
          name: 'erpVendorName-2',
          erpVendorCode: 'erpVendorCode-2',
        },
      ] as ErpVendorResponse[],
      pageNumber: 1,
      pageSize: 2,
      totalItems: 2,
      totalPages: 1,
    } as Paginated<ErpVendorResponse>;

    const gridConfigStub = MockService(DistributorsGridConfig, {
      getGridOptions: () => {
        return mockGridOptions;
      },
    });

    const routerStub = MockService(Router);

    const distributorManagementFacadeStub = MockService(DistributorManagementFacade, {
      relationships$: EMPTY,
      erpVendors$: EMPTY,
      isLoadedRelationshipFailure$: EMPTY,
      isLoadContactsFailure$: EMPTY,
      isDeletedRelationshipSuccess$: EMPTY,
      isDeletedRelationshipFailure$: EMPTY,
      loadRelationships() {},
      deleteRelationship() {},
      loadContacts() {},
    });

    const contractorIntegrationServiceStub = MockService(ContractorIntegrationService, {
      getErpVendors: () => EMPTY,
    });

    const toastServiceStub = MockService(ToastService, {
      success: () => {},
      error: () => {},
    });

    const featureFlagsApiStub = MockService(FeatureFlagsApi, {
      featureFlagData$: EMPTY,
    });

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      declarations: [
        DistributorsGridComponent,
        MockComponent(MEPGridComponent),
        MockComponent(EditRelationshipComponent),
        MockDirective(SpinnerDirective),
      ],
      providers: [
        { provide: DistributorsGridConfig, useFactory: () => gridConfigStub },
        { provide: Router, useFactory: () => routerStub },
        { provide: DistributorManagementFacade, useFactory: () => distributorManagementFacadeStub },
        { provide: ToastService, useFactory: () => toastServiceStub },
        { provide: ContractorIntegrationService, useFactory: () => contractorIntegrationServiceStub },
        { provide: FeatureFlagsApi, useFactory: () => featureFlagsApiStub },
        { provide: DISTRIBUTOR_MANAGEMENT_CONFIG, useValue: distributorConfig },
        provideZoneChangeDetection()
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(DistributorsGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  afterEach(() => {
    jest.resetAllMocks();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Grid configuration', () => {
    it('should not allow grid editing', () => {
      setShowRelationsAdditionalColumns(false);
      setIsSendToERPEnabled(true);

      fixture = TestBed.createComponent(DistributorsGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);

      expect(mepGrid.gridOptions.editing.allowUpdating).toEqual(false);
    });

    it('should exclude vendorCode column from grid when it is configured not to show it', () => {
      setShowRelationsAdditionalColumns(false);
      setIsSendToERPEnabled(false);

      fixture = TestBed.createComponent(DistributorsGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);

      expect(mepGrid.gridOptions.columns.find((column) => column.dataField === 'vendorCode')).toEqual(undefined);
      expect(mepGrid.gridOptions.columns.length).toEqual(4);
    });

    it('should exclude actions column from grid when it is configured not to show it', () => {
      setShowRelationsAdditionalColumns(false);
      setIsSendToERPEnabled(false);

      fixture = TestBed.createComponent(DistributorsGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);

      expect(mepGrid.gridOptions.columns.find((column) => column.dataField === 'actions')).toEqual(undefined);
      expect(mepGrid.gridOptions.columns.length).toEqual(4);
    });

    it('should exclude emailAddresses column from grid when it is configured not to show it', () => {
      setShowRelationsAdditionalColumns(false);
      setIsSendToERPEnabled(false);

      fixture = TestBed.createComponent(DistributorsGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);

      expect(mepGrid.gridOptions.columns.find((column) => column.dataField === 'emailAddresses')).toEqual(undefined);
      expect(mepGrid.gridOptions.columns.length).toEqual(4);
    });

    it('should keep additional columns when relations columns are enabled and hide vendorCode when ERP vendors are disabled', () => {
      setShowRelationsAdditionalColumns(true);
      setIsSendToERPEnabled(false);

      const distributorManagementFacade = TestBed.inject(DistributorManagementFacade);
      const loadContactsSpy = jest.spyOn(distributorManagementFacade, 'loadContacts');
      mockContacts.totalPages = 2;
      distributorManagementFacade.contacts$ = concat(of(undefined), of(mockContacts));

      fixture = TestBed.createComponent(DistributorsGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);

      expect(mepGrid.gridOptions.columns.find((column) => column.dataField === 'vendorCode')).toEqual(undefined);
      expect(mepGrid.gridOptions.columns.find((column) => column.dataField === 'emailAddresses')).toBeDefined();
      expect(mepGrid.gridOptions.columns.find((column) => column.dataField === 'actions')).toBeDefined();
      expect(mepGrid.gridOptions.columns.length).toEqual(7);
      expect(loadContactsSpy).toHaveBeenCalledWith(1, 100);
    });

    it('should hide additional columns when showRelationsAdditionalColumns is false', () => {
      setShowRelationsAdditionalColumns(false);
      setIsSendToERPEnabled(false);

      fixture = TestBed.createComponent(DistributorsGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);

      expect(mepGrid.gridOptions.columns.find((column) => column.dataField === 'emailAddresses')).toEqual(undefined);
      expect(mepGrid.gridOptions.columns.find((column) => column.dataField === 'vendorCode')).toEqual(undefined);
      expect(mepGrid.gridOptions.columns.find((column) => column.dataField === 'actions')).toEqual(undefined);
      expect(mepGrid.gridOptions.columns.length).toEqual(4);
    });

    it('should set no data graphic info when there is no data', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.gridOptions.noDataInfoGraphic).toBeDefined();
      expect(mepGrid.gridOptions.noDataInfoGraphic.imageSrc).toBeDefined();
      expect(mepGrid.gridOptions.noDataInfoGraphic.title).toBeDefined();
      expect(mepGrid.gridOptions.noDataInfoGraphic.message).toBeDefined();
    });
  });

  describe('onCloseEditDialog', () => {
    it('should set the displayEditDialog to false when dialog is close', () => {
      const fixture = TestBed.createComponent(DistributorsGridComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();
      component.onCloseEditDialog();

      expect(component.displayEditDialog).toEqual(false);
    });
  });

  describe('Load Relationships', () => {
    [{}, { pageNumber: 1, pageSize: 20 }].forEach((pagination) => {
      it(`should call the loadRelationships with pageNumber=${pagination.pageNumber} and pageSize=${pagination.pageSize}`, () => {
        let loadRelationshipsSpy;
        const fixture = TestBed.createComponent(DistributorsGridComponent);
        const component = fixture.componentInstance;

        const distributorManagementFacade = TestBed.inject(DistributorManagementFacade);
        distributorManagementFacade.isCreatedRelationshipFailure$ = EMPTY;

        if (pagination.pageNumber && pagination.pageSize) {
          loadRelationshipsSpy = jest.spyOn(distributorManagementFacade, 'loadRelationships');

          distributorManagementFacade.relationships$ = of(mockResponse);

          component.loadData({ skip: 0, take: pagination.pageSize } as any);
        } else {
          loadRelationshipsSpy = jest.spyOn(distributorManagementFacade, 'loadRelationships');
          distributorManagementFacade.relationships$ = of(mockResponse);

          component.loadData({ skip: 0, take: 100 } as any);
        }

        fixture.detectChanges();

        if (pagination.pageNumber && pagination.pageSize) {
          expect(loadRelationshipsSpy).toHaveBeenCalledWith(1, 20);
        } else {
          expect(loadRelationshipsSpy).toHaveBeenCalledWith(1, 100);
        }
      });
    });

    it('should empty list and set total count to 0 on error', () => {
      const fixture = TestBed.createComponent(DistributorsGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const distributorManagementFacade = TestBed.inject(DistributorManagementFacade);
      jest.spyOn(distributorManagementFacade, 'loadRelationships');
      distributorManagementFacade.relationships$ = of(null);

      component
        .loadData({
          skip: 40,
          take: 20,
        } as any)
        .then(function (result) {
          expect(result).toEqual({
            data: [],
            totalCount: 0,
          } as any);
        });
    });

    it('should set empty list and set total count to 0 when relationships$ is empty', () => {
      const fixture = TestBed.createComponent(DistributorsGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const distributorManagementFacade = TestBed.inject(DistributorManagementFacade);
      jest.spyOn(distributorManagementFacade, 'loadRelationships');
      distributorManagementFacade.relationships$ = of({ items: [], totalItems: 0 } as any);

      component
        .loadData({
          skip: 40,
          take: 20,
        } as any)
        .then(function (result) {
          expect(result).toEqual({
            data: [],
            totalCount: 0,
          } as any);
        });
    });

    it('should keep previous list content and total count when second page is empty', async () => {
      const fixture = TestBed.createComponent(DistributorsGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const distributorManagementFacade = TestBed.inject(DistributorManagementFacade);
      distributorManagementFacade.relationships$ = of(mockResponse);

      const result = await component.loadData({
        skip: 0,
        take: 20,
      } as any);

      // Assert - First page results
      expect(result.data.length).toBe(mockRelationships.length);
      expect(result.data.map((item) => item.id)).toEqual(mockRelationships.map((item) => item.id));
      expect(result.totalCount).toBe(mockResponse.totalItems);

      // Setup second page response
      distributorManagementFacade.relationships$ = of({ items: [], totalItems: 0, totalPages: 0 } as any);

      // Act - Second page load
      await component.loadData({
        skip: 20,
        take: 20,
      } as any);

      // Assert - result after second page load
      expect(result.data.length).toBe(mockRelationships.length);
      expect(result.data.map((item) => item.id)).toEqual(mockRelationships.map((item) => item.id));
      expect(result.totalCount).toBe(mockResponse.totalItems);
    });

    it('should add the second page content to previous list content', async () => {
      const fixture = TestBed.createComponent(DistributorsGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const mockRelationships2 = [
        {
          id: 'relationshipId-3',
          distributor: {
            id: 'distributor-3',
            name: 'example3',
            status: RelationshipStatus.Approved,
          },
        },
      ];

      const mockResponse2 = {
        items: mockRelationships2,
        itemCount: 1,
        totalPages: 2,
        totalItems: 3,
        pageNumber: 1,
        pageSize: 2,
      } as any;

      const distributorManagementFacade = TestBed.inject(DistributorManagementFacade);

      // Setup first page response
      distributorManagementFacade.relationships$ = of(mockResponse);

      // Act - First page load
      const result = await component.loadData({
        skip: 0,
        take: 20,
      } as any);

      // Assert - First page results
      expect(result.data.length).toBe(mockRelationships.length);
      expect(result.data.map((item) => item.id)).toEqual(mockRelationships.map((item) => item.id));
      expect(result.totalCount).toBe(mockResponse.totalItems);

      // Setup second page response
      distributorManagementFacade.relationships$ = of(mockResponse2);

      // Act - Second page load
      await component.loadData({
        skip: 20,
        take: 20,
      } as any);

      // Assert - result after second page load
      expect(result.data.length).toBe(mockRelationships.length + mockRelationships2.length);
      expect(result.data.map((item) => item.id)).toEqual([
        ...mockRelationships.map((item) => item.id),
        ...mockRelationships2.map((item) => item.id),
      ]);
      expect(result.totalCount).toBe(mockResponse2.totalItems);
    });

    it('should stop the spinner and display a tost error message when the GET relationship operation failed', fakeAsync(() => {
      const distributorManagementFacade = TestBed.inject(DistributorManagementFacade);
      const translocoService = TestBed.inject(TranslocoService);
      const toastService = TestBed.inject(ToastService);

      let isLoadedRelationshipFailureSubject = new Subject<any>();
      distributorManagementFacade.isLoadedRelationshipFailure$ = isLoadedRelationshipFailureSubject.asObservable();

      jest.spyOn(distributorManagementFacade, 'loadRelationships');
      jest.spyOn(translocoService, 'translateObject').mockImplementation((key: any) => {
        switch (key) {
          case 'distributorManagement.distributorsGrid.loadDistributorsFailure':
            return 'Failed to load distributors' as any;
          case 'distributorManagement.noDistributorConnections.title':
            return 'Title' as any;
          case 'distributorManagement.noDistributorConnections.message':
            return 'Message' as any;
        }
      });
      jest.spyOn(toastService, 'error');

      const fixture = TestBed.createComponent(DistributorsGridComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();

      component.loadData({ skip: 0, take: 100 } as any);
      isLoadedRelationshipFailureSubject.next(true);

      tick(100);
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);

      expect(toastService.error).toHaveBeenCalledWith('Failed to load distributors', 'toastError', 4000);
      expect(mepGrid.gridOptions.noDataInfoGraphic).toEqual({
        imageSrc: 'assets/estimation/images/sad-faces.svg',
        title: 'Title',
        message: 'Message',
      });
    }));
  });

  describe('Load Erp Vendors and Contacts', () => {
    it('should GET the erpVendors/contacts and returns data', fakeAsync(() => {
      setShowRelationsAdditionalColumns(true);
      setIsSendToERPEnabled(true);

      const distributorManagementFacade = TestBed.inject(DistributorManagementFacade);
      let loadErpVendorsSpy = jest.spyOn(distributorManagementFacade, 'loadErpVendors');
      mockErpVendorsResponse.totalPages = 2;
      distributorManagementFacade.erpVendors$ = of(mockErpVendorsResponse);

      let loadContactsSpy = jest.spyOn(distributorManagementFacade, 'loadContacts');
      distributorManagementFacade.contacts$ = concat(of(undefined), of(mockContacts));

      fixture = TestBed.createComponent(DistributorsGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      tick(100);
      expect(loadErpVendorsSpy).toHaveBeenCalled();
      expect(loadContactsSpy).toHaveBeenCalled();
      expect(loadContactsSpy).toHaveBeenCalledWith(1, 100);
    }));

    it('the GET erpVendors should return empty list when no one items were found', fakeAsync(() => {
      setShowRelationsAdditionalColumns(true);
      setIsSendToERPEnabled(true);

      fixture = TestBed.createComponent(DistributorsGridComponent);
      component = fixture.componentInstance;

      const distributorManagementFacade = TestBed.inject(DistributorManagementFacade);
      let loadErpVendorsSpy = jest.spyOn(distributorManagementFacade, 'loadErpVendors');
      distributorManagementFacade.erpVendors$ = of(null);

      let loadContactsSpy = jest.spyOn(distributorManagementFacade, 'loadContacts');
      distributorManagementFacade.contacts$ = concat(of(undefined), of(mockContacts));

      fixture.detectChanges();
      tick(100);

      expect(component.erpVendors).toEqual([]);
      expect(loadErpVendorsSpy).toHaveBeenCalledWith(1, 100);
      expect(loadContactsSpy).toHaveBeenCalledWith(1, 100);
    }));

    it('the GET contacts should return empty list when no one items were found', fakeAsync(() => {
      setShowRelationsAdditionalColumns(true);
      setIsSendToERPEnabled(false);

      fixture = TestBed.createComponent(DistributorsGridComponent);
      component = fixture.componentInstance;

      const distributorManagementFacade = TestBed.inject(DistributorManagementFacade);

      jest.spyOn(distributorManagementFacade, 'loadContacts');
      distributorManagementFacade.contacts$ = concat(of(undefined), of(null));

      fixture.detectChanges();
      tick(100);

      expect(component.allContacts).toEqual([]);
    }));

    it('should return an empty list and display a tost error message when the GET contacts operation failed', fakeAsync(() => {
      const fixture = TestBed.createComponent(DistributorsGridComponent);
      const component = fixture.componentInstance;
      let isLoadContactsFailureSubject: Subject<any>;

      fixture.detectChanges();

      const distributorManagementFacade = TestBed.inject(DistributorManagementFacade);
      const translocoService = TestBed.inject(TranslocoService);
      const toastService = TestBed.inject(ToastService);

      isLoadContactsFailureSubject = new Subject();
      distributorManagementFacade.isLoadContactsFailure$ = isLoadContactsFailureSubject.asObservable();
      distributorManagementFacade.contacts$ = of(null);

      jest.spyOn(distributorManagementFacade, 'loadContacts');
      const translocoSpy = jest
        .spyOn(translocoService, 'translateObject')
        .mockReturnValue(<any>'Failed to load contacts');

      jest.spyOn(translocoService, 'translateObject');
      jest.spyOn(toastService, 'error');

      component.loadAllContacts();
      isLoadContactsFailureSubject.next(true);
      tick(100);

      expect(component.allContacts).toEqual([]);
      expect(toastService.error).toHaveBeenCalledWith('Failed to load contacts');
      expect(translocoSpy).toHaveBeenCalledWith('distributorManagement.distributorsGrid.loadContactsFailure');
    }));
  });

  describe('Add distributor', () => {
    it('should display the add distributor button in the toolbar', () => {
      fixture = TestBed.createComponent(DistributorsGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.gridOptions.toolbarOptions.items[1]).toEqual(
        expect.objectContaining({ ...defaultCreateToolbarItem })
      );
    });

    it('should route to the add distributor page when the add distributor button is clicked', () => {
      fixture = TestBed.createComponent(DistributorsGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      const router = TestBed.inject(Router);
      jest.spyOn(router, 'navigate');
      component.gridOptions.toolbarOptions.items[1].itemClicked(null);

      expect(router.navigate).toHaveBeenCalledWith(['/mydistributors', 'add']);
    });
  });

  describe('Delete Distributor', () => {
    let distributorManagementFacade: DistributorManagementFacade;
    let isDeletedRelationshipSuccessSubject: Subject<any>;
    let isDeletedRelationshipFailureSubject: Subject<any>;

    beforeEach(() => {
      distributorManagementFacade = TestBed.inject(DistributorManagementFacade);
      isDeletedRelationshipSuccessSubject = new Subject();
      isDeletedRelationshipFailureSubject = new Subject();

      jest.spyOn(distributorManagementFacade, 'deleteRelationship');
      distributorManagementFacade.isDeletedRelationshipSuccess$ = isDeletedRelationshipSuccessSubject.asObservable();
      distributorManagementFacade.isDeletedRelationshipFailure$ = isDeletedRelationshipFailureSubject.asObservable();
    });

    it('should show disabled tooltip text on hover delete button when no row selected', () => {
      const translocoService = TestBed.inject(TranslocoService);
      const translocoSpy = jest
        .spyOn(translocoService, 'translateObject')
        .mockReturnValue('Select a distributor to remove' as any);

      let emit;
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      mepGrid.gridOptions.toolbarOptions.items[0].tooltipText$.subscribe((tooltipText) => (emit = tooltipText));

      expect(emit).toEqual('Select a distributor to remove');
      expect(translocoSpy).toHaveBeenCalledWith('distributorManagement.distributorsGrid.disableDeleteTooltip');
    });

    it('should show disabled tooltip text on hover delete button when submitted status distributor is selected', () => {
      const translocoService = TestBed.inject(TranslocoService);
      const translocoSpy = jest
        .spyOn(translocoService, 'translateObject')
        .mockReturnValue('Submitted distributors cannot be removed' as any);

      let emit;
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      mepGrid.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ status: RelationshipStatus.Submitted }] });
      mepGrid.gridOptions.toolbarOptions.items[0].tooltipText$.subscribe((tooltipText) => (emit = tooltipText));

      expect(emit).toEqual('Submitted distributors cannot be removed');
      expect(translocoSpy).toHaveBeenCalledWith(
        'distributorManagement.distributorsGrid.disableDeleteTooltipOnSubmittedStatus'
      );
    });

    it('should show delete tooltip text on hover delete button when approved/rejected distributor is selected', () => {
      const translocoService = TestBed.inject(TranslocoService);
      const translocoSpy = jest.spyOn(translocoService, 'translateObject').mockReturnValue('Remove Distributor' as any);

      let emit;
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      mepGrid.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ status: RelationshipStatus.Approved }] });
      mepGrid.gridOptions.toolbarOptions.items[0].tooltipText$.subscribe((tooltipText) => (emit = tooltipText));

      expect(emit).toEqual('Remove Distributor');
      expect(translocoSpy).toHaveBeenCalledWith('distributorManagement.distributorsGrid.deleteTooltip');
    });

    it('should disable delete button when no row selected', () => {
      const translocoService = TestBed.inject(TranslocoService);
      const translocoSpy = jest.spyOn(translocoService, 'translateObject');

      fixture = TestBed.createComponent(DistributorsGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      let emit;
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      mepGrid.gridOptions.toolbarOptions.items[0].disableItem$.subscribe((disabled) => (emit = disabled));

      expect(emit).toBeTruthy();
    });

    it('should disable delete button when submitted status distributor is selected', () => {
      const translocoService = TestBed.inject(TranslocoService);
      const translocoSpy = jest.spyOn(translocoService, 'translateObject');

      let emit;
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      mepGrid.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ status: RelationshipStatus.Submitted }] });
      mepGrid.gridOptions.toolbarOptions.items[0].disableItem$.subscribe((disabled) => (emit = disabled));

      expect(emit).toBeTruthy();
    });

    it('should enable delete button when approved/rejected distributor is selected', () => {
      const translocoService = TestBed.inject(TranslocoService);
      const translocoSpy = jest.spyOn(translocoService, 'translateObject');

      let emit;
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      mepGrid.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ status: RelationshipStatus.Approved }] });
      mepGrid.gridOptions.toolbarOptions.items[0].disableItem$.subscribe((tooltipText) => (emit = tooltipText));

      expect(emit).toBeFalsy();
    });

    it('should remove selected distributor when delete button is clicked and call distributor deleted operation from facade', fakeAsync(() => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      mepGrid.gridOptions.onSelectionChanged(<any>{
        selectedRowsData: [{ id: '123', distributor: { id: '1', status: RelationshipStatus.Approved } }],
      });

      const mockReload = jest.fn().mockReturnValue(Promise.resolve(true));
      component.mepGrid = <any>{
        dxGrid: {
          instance: {
            getDataSource: jest.fn().mockReturnValue({
              reload: mockReload,
            }),
          },
        },
      };

      mepGrid.gridOptions.toolbarOptions.items[0].itemClicked({});
      isDeletedRelationshipSuccessSubject.next(true);

      tick(100);

      expect(distributorManagementFacade.deleteRelationship).toHaveBeenCalledWith('123');
    }));

    it('should show success information when distributor successfully deleted', fakeAsync(() => {
      const toastService = TestBed.inject(ToastService);
      jest.spyOn(toastService, 'success');
      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translateObject').mockImplementation((key: any) => {
        if (key === 'distributorManagement.distributorsGrid.deleteDistributorSuccess') {
          return <any>'Successfully removed distributor';
        }

        return <any>'';
      });

      fixture = TestBed.createComponent(DistributorsGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      mepGrid.gridOptions.onSelectionChanged(<any>{
        selectedRowsData: [{ distributorId: '123', relationshipId: '1', status: RelationshipStatus.Approved }],
      });

      const mockReload = jest.fn().mockReturnValue(Promise.resolve(true));
      component.mepGrid = <any>{
        dxGrid: {
          instance: {
            getDataSource: jest.fn().mockReturnValue({
              reload: mockReload,
            }),
          },
        },
      };

      mepGrid.gridOptions.toolbarOptions.items[0].itemClicked({});
      isDeletedRelationshipSuccessSubject.next(true);

      tick(100);

      fixture.detectChanges();

      expect(toastService.success).toHaveBeenCalledWith('Successfully removed distributor');
    }));

    it('should show failure information when delete distributor fails', () => {
      const toastService = TestBed.inject(ToastService);
      jest.spyOn(toastService, 'error');
      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translateObject').mockImplementation((key: any) => {
        if (key === 'distributorManagement.distributorsGrid.deleteDistributorFailure') {
          return <any>'Failed to remove distributor';
        }

        return <any>'';
      });

      fixture = TestBed.createComponent(DistributorsGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      mepGrid.gridOptions.onSelectionChanged(<any>{
        selectedRowsData: [{ distributorId: '123', relationshipId: '1', status: RelationshipStatus.Approved }],
      });

      mepGrid.gridOptions.toolbarOptions.items[0].itemClicked({});
      fixture.detectChanges();

      isDeletedRelationshipFailureSubject.next(true);

      expect(toastService.error).toHaveBeenCalledWith('Failed to remove distributor');
    });

    it('should clear selected distributor when delete distributor is failed', () => {
      fixture = TestBed.createComponent(DistributorsGridComponent);
      fixture.detectChanges();
      fixture.componentInstance.mepGrid.dxGrid = <any>{
        instance: {
          clearSelection: jest.fn(),
        },
      };

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      mepGrid.gridOptions.onSelectionChanged(<any>{
        selectedRowsData: [{ distributorId: '123', relationshipId: '1', status: RelationshipStatus.Approved }],
      });

      mepGrid.gridOptions.toolbarOptions.items[0].itemClicked({});
      fixture.detectChanges();

      isDeletedRelationshipFailureSubject.next(true);

      expect(fixture.componentInstance.mepGrid.dxGrid.instance.clearSelection).toHaveBeenCalled();
    });

    it('should hide the progress indicator on success', fakeAsync(() => {
      fixture = TestBed.createComponent(DistributorsGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      mepGrid.gridOptions.onSelectionChanged(<any>{
        selectedRowsData: [{ distributorId: '123', relationshipId: '1', status: RelationshipStatus.Approved }],
      });

      const mockReload = jest.fn().mockReturnValue(Promise.resolve(true));
      component.mepGrid = <any>{
        dxGrid: {
          instance: {
            getDataSource: jest.fn().mockReturnValue({
              reload: mockReload,
            }),
          },
        },
      };

      const spinnerStates = [];
      component.showBusy = true;
      spinnerStates.push(component.showBusy);

      mepGrid.gridOptions.toolbarOptions.items[0].itemClicked({});
      isDeletedRelationshipSuccessSubject.next(true);

      tick(100);

      fixture.detectChanges();
      spinnerStates.push(component.showBusy);

      expect(spinnerStates).toEqual([true, false]);
    }));

    it('should hide progress indicator when delete distributor is failed', () => {
      fixture = TestBed.createComponent(DistributorsGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      fixture.componentInstance.mepGrid.dxGrid = <any>{
        instance: {
          clearSelection: jest.fn(),
        },
      };

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      mepGrid.gridOptions.onSelectionChanged(<any>{
        selectedRowsData: [{ distributorId: '123', relationshipId: '1', status: RelationshipStatus.Approved }],
      });

      const spinnerStates = [];
      component.showBusy = true;
      spinnerStates.push(component.showBusy);

      mepGrid.gridOptions.toolbarOptions.items[0].itemClicked({});
      isDeletedRelationshipFailureSubject.next(true);

      fixture.detectChanges();
      spinnerStates.push(component.showBusy);

      expect(spinnerStates).toEqual([true, false]);
    });
  });

  describe('onEditCompleted', () => {
    it('should reload the dataSource on onEditCompleted', fakeAsync(() => {
      const distributorManagementFacade = TestBed.inject(DistributorManagementFacade);

      let loadContactsSpy = jest.spyOn(distributorManagementFacade, 'loadContacts');
      distributorManagementFacade.contacts$ = concat(of(undefined), of(mockContacts));

      fixture = TestBed.createComponent(DistributorsGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const mockReload = jest.fn().mockReturnValue(Promise.resolve(true));
      component.mepGrid = <any>{
        dxGrid: {
          instance: {
            getDataSource: jest.fn().mockReturnValue({
              reload: mockReload,
            }),
          },
        },
      };

      component.onEditCompleted();
      tick(100);

      expect(component.mepGrid.dxGrid.instance.getDataSource).toHaveBeenCalled();
      expect(component.mepGrid.dxGrid.instance.getDataSource().reload).toHaveBeenCalled();
      expect(loadContactsSpy).toHaveBeenCalledWith(1, 100);
    }));
  });
});

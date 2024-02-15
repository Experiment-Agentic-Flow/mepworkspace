import { ContactResponse, ErpVendorResponse, Paginated, RelationshipStatus } from '@hcworkspace/shared/content/distributor/management/model';
import { By } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { ComponentFixture, TestBed, fakeAsync, tick, waitForAsync } from '@angular/core/testing';
import { EMPTY, Subject, concat, of } from 'rxjs';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';

import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { DistributorsGridComponent } from './distributors-grid.component';
import { DistributorsGridConfig } from './configuration/distributors-grid.config';
import {
  DistributorManagementFacade,
  } from '@hcworkspace/shared/content/distributor/management/data-access';
import { defaultCreateToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { StateService } from '../../application-services/state.service';
import { ContractorIntegrationService } from 'libs/shared/content/distributor/management/data-access/src/lib/services/contractor-integration.service';
import { EditRelationshipComponent } from '../edit-relationship-dialog/edit-relationship-dialog.component';

describe('DistributorsGridComponent', () => {
  let component: DistributorsGridComponent;
  let fixture: ComponentFixture<DistributorsGridComponent>;
  let mockContacts: Paginated<ContactResponse>;
  let mockErpVendorsResponse: Paginated<ErpVendorResponse>;

  const mockRelationships = [
    {
      id: 'relationshipId-1',
      distributor: {
        id: 'distributor-1',
        name: 'example1',
        status: RelationshipStatus.Approved
      }
    },
    {
      id: 'relationshipId-2',
      distributor: {
        id: 'distributor-1',
        name: 'example2',
        status: RelationshipStatus.Submitted
      }
    }
  ];

  const mockResponse = {
    items : mockRelationships,
    itemCount: 3,
    totalPages: 1,
    totalItems: 3,
    pageNumber: 1,
    pageSize: 1
  } as any;

  beforeEach(
    waitForAsync(() => {
      const mockGridOptions = <MEPGridOptions>{
        columns: [{ dataField: 'distributorId' }],
        editing: {},
        noDataInfoGraphic: {}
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
            erpVendorCode: 'erpVendorCode-1'
          },
          {
            name: 'erpVendorName-2',
            erpVendorCode: 'erpVendorCode-2'
          }
      ] as ErpVendorResponse[],
        pageNumber: 1,
        pageSize: 2,
        totalItems: 2,
        totalPages: 1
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
        loadContacts() {}
      });

      const contractorIntegrationServiceStub = MockService(ContractorIntegrationService, {
        getErpVendors: () => EMPTY
      });

      const toastServiceStub = MockService(ToastService, {
        success: () => {},
        error: () => {},
      });

      const stateServiceStub = MockService(StateService, {
        showRelationsAdditionalColumns$: EMPTY,
        isSendToERPEnabled$: EMPTY,
      });

      TestBed.configureTestingModule({
        imports: [
          TranslocoTestingModule.forRoot({
            langs: { en: {} },
            translocoConfig: {
              availableLangs: ['en'],
              defaultLang: 'en',
            }
          }),
        ],
        declarations: [DistributorsGridComponent, MockComponent(MEPGridComponent), MockComponent(EditRelationshipComponent), MockDirective(SpinnerDirective)],
        providers: [
            { provide: DistributorsGridConfig, useFactory: () => gridConfigStub },
          { provide: Router, useFactory: () => routerStub },
          { provide: DistributorManagementFacade, useFactory: () => distributorManagementFacadeStub },
          { provide: ToastService, useFactory: () => toastServiceStub },
          { provide: ContractorIntegrationService, useFactory: () => contractorIntegrationServiceStub },
          { provide: StateService, useFactory: () => stateServiceStub },
        ],
      }).compileComponents();

      fixture = TestBed.createComponent(DistributorsGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    })
  );

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Grid configuration', () => {
    it('should not allow grid editing', () => {
      const stateService = TestBed.inject(StateService);
      stateService.showRelationsAdditionalColumns$ = of(false);
      stateService.isSendToERPEnabled$ = of(true);

      fixture = TestBed.createComponent(DistributorsGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);

      expect(mepGrid.gridOptions.editing.allowUpdating).toEqual(false);
    });

    it('should exclude vendorCode column from grid when it is configured not to show it', () => {
      const stateService = TestBed.inject(StateService);
      stateService.showRelationsAdditionalColumns$ = of(false);
      stateService.isSendToERPEnabled$ = of(false);

      fixture = TestBed.createComponent(DistributorsGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);

      expect(mepGrid.gridOptions.columns.find(column => column.dataField === 'vendorCode')).toEqual(undefined);
      expect(mepGrid.gridOptions.columns.length).toEqual(4);
    });

    it('should exclude actions column from grid when it is configured not to show it', () => {
      const stateService = TestBed.inject(StateService);
      stateService.showRelationsAdditionalColumns$ = of(false);
      stateService.isSendToERPEnabled$ = of(false);

      fixture = TestBed.createComponent(DistributorsGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);

      expect(mepGrid.gridOptions.columns.find(column => column.dataField === 'actions')).toEqual(undefined);
      expect(mepGrid.gridOptions.columns.length).toEqual(4);
    });

    it('should exclude emailAddresses column from grid when it is configured not to show it', () => {
      const stateService = TestBed.inject(StateService);
      stateService.showRelationsAdditionalColumns$ = of(false);
      stateService.isSendToERPEnabled$ = of(false);

      fixture = TestBed.createComponent(DistributorsGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);

      expect(mepGrid.gridOptions.columns.find(column => column.dataField === 'emailAddresses')).toEqual(undefined);
      expect(mepGrid.gridOptions.columns.length).toEqual(4);
    });

    it('should exclude erpVendorCode column from grid when it is configured not to show it and to load only contacts', () => {
      const stateService = TestBed.inject(StateService);
      stateService.showRelationsAdditionalColumns$ = of(true);
      stateService.isSendToERPEnabled$ = of(false);

      const distributorManagementFacade = TestBed.inject(DistributorManagementFacade);
      let loadContactsSpy = spyOn(distributorManagementFacade, "loadContacts").withArgs(1, 100).and.returnValue();
      mockContacts.totalPages = 2;
      distributorManagementFacade.contacts$ = concat(of(undefined), of(mockContacts));

      fixture = TestBed.createComponent(DistributorsGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);

      expect(mepGrid.gridOptions.columns.find(column => column.dataField === 'vendorCode')).toEqual(undefined);
      expect(mepGrid.gridOptions.columns.length).toEqual(7);
      expect(loadContactsSpy).toHaveBeenCalled();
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
    [{}, {pageNumber:1, pageSize: 20}].forEach((pagination) => {
      it(`should call the loadRelationships with pageNumber=${pagination.pageNumber} and pageSize=${pagination.pageSize}`, () => {
        let loadRelationshipsSpy;
        const fixture = TestBed.createComponent(DistributorsGridComponent);
        const component = fixture.componentInstance;

        const distributorManagementFacade = TestBed.inject(DistributorManagementFacade);
        distributorManagementFacade.isCreatedRelationshipFailure$ = EMPTY;

        if(pagination.pageNumber && pagination.pageSize) {
          loadRelationshipsSpy = spyOn(distributorManagementFacade, "loadRelationships")
            .withArgs(pagination.pageNumber, pagination.pageSize).and.returnValue();

          distributorManagementFacade.relationships$ = of(mockResponse);

          component.loadData({skip: 0, take: pagination.pageSize} as any);
        } else {
          loadRelationshipsSpy = spyOn(distributorManagementFacade, "loadRelationships")
            .withArgs(1, 100).and.returnValue();
          distributorManagementFacade.relationships$ = of(mockResponse);

          component.loadData({skip: 0, take: 100} as any);
        }

        fixture.detectChanges();

        if(pagination.pageNumber && pagination.pageSize) {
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
      spyOn(distributorManagementFacade, 'loadRelationships').and.returnValue();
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

    it('should stop the spinner and display a tost error message when the GET relationship operation failed', fakeAsync(() => {
      const fixture = TestBed.createComponent(DistributorsGridComponent);
      const component = fixture.componentInstance;
      let isLoadedRelationshipFailureSubject: Subject<any>;

      fixture.detectChanges();

      const distributorManagementFacade = TestBed.inject(DistributorManagementFacade);
      const translocoService = TestBed.inject(TranslocoService);
      const toastService = TestBed.inject(ToastService);

      isLoadedRelationshipFailureSubject = new Subject();
      distributorManagementFacade.isLoadedRelationshipFailure$ = isLoadedRelationshipFailureSubject.asObservable();

      spyOn(distributorManagementFacade, 'loadRelationships');
      spyOn(translocoService, 'translateObject')
        .withArgs('distributorManagement.distributorsGrid.loadDistributorsFailure' as any)
        .and.returnValue(<any>'Failed to load distributors')
        .withArgs('distributorManagement.noDistributorConnections.title' as any)
        .and.returnValue(<any>'Title')
        .withArgs('distributorManagement.noDistributorConnections.message' as any)
        .and.returnValue(<any>'Message');
      spyOn(toastService, 'error');

      component.loadData({skip: 0, take: 100} as any);
      isLoadedRelationshipFailureSubject.next(true);

      tick(100);
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);

      expect(toastService.error).toHaveBeenCalledWith('Failed to load distributors');
      expect(mepGrid.gridOptions.noDataInfoGraphic).toEqual({
        imageSrc: 'assets/estimation/images/sad-faces.svg',
        title: 'Title',
        message: 'Message'
      });
    }));
  });

  describe('Load Erp Vendors and Contacts', () => {
    it('should GET the erpVendors/contacts and returns data', fakeAsync(() => {
      const stateService = TestBed.inject(StateService);
      stateService.showRelationsAdditionalColumns$ = of(true);
      stateService.isSendToERPEnabled$ = of(true);

      fixture = TestBed.createComponent(DistributorsGridComponent);
      component = fixture.componentInstance;

      const distributorManagementFacade = TestBed.inject(DistributorManagementFacade);
      let loadErpVendorsSpy = spyOn(distributorManagementFacade, "loadErpVendors").and.returnValue();
      mockErpVendorsResponse.totalPages = 2;
      distributorManagementFacade.erpVendors$ = of(mockErpVendorsResponse);

      let loadContactsSpy = spyOn(distributorManagementFacade, "loadContacts").withArgs(1, 100).and.returnValue();
      distributorManagementFacade.contacts$ = concat(of(undefined), of(mockContacts));

      fixture.detectChanges();
      tick(100);

      expect(loadErpVendorsSpy).toHaveBeenCalled();
      expect(loadContactsSpy).toHaveBeenCalled();
    }));

    it('the GET erpVendors should return empty list when no one items were found', fakeAsync(() => {
      const stateService = TestBed.inject(StateService);
      stateService.showRelationsAdditionalColumns$ = of(true);
      stateService.isSendToERPEnabled$ = of(true);

      fixture = TestBed.createComponent(DistributorsGridComponent);
      component = fixture.componentInstance;

      const distributorManagementFacade = TestBed.inject(DistributorManagementFacade);
      let loadErpVendorsSpy = spyOn(distributorManagementFacade, 'loadErpVendors').and.returnValue();
      distributorManagementFacade.erpVendors$ = of(null);

      let loadContactsSpy = spyOn(distributorManagementFacade, "loadContacts").withArgs(1, 100).and.returnValue();
      distributorManagementFacade.contacts$ = concat(of(undefined), of(mockContacts));

      fixture.detectChanges();
      tick(100);

      expect(component.erpVendors).toEqual([]);
      expect(loadErpVendorsSpy).toHaveBeenCalledWith(1, 100);
      expect(loadContactsSpy).toHaveBeenCalledWith(1, 100);
    }));

    it('the GET contacts should return empty list when no one items were found', fakeAsync(() => {
      const stateService = TestBed.inject(StateService);
      stateService.showRelationsAdditionalColumns$ = of(true);
      stateService.isSendToERPEnabled$ = of(false);

      fixture = TestBed.createComponent(DistributorsGridComponent);
      component = fixture.componentInstance;

      const distributorManagementFacade = TestBed.inject(DistributorManagementFacade);

      let loadContactsSpy = spyOn(distributorManagementFacade, "loadContacts").withArgs(1, 100).and.returnValue();
      distributorManagementFacade.contacts$ = concat(of(undefined), of(null));

      fixture.detectChanges();
      tick(100);

      expect(component.allContacts).toEqual([]);
      expect(loadContactsSpy).toHaveBeenCalledWith(1, 100);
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

      spyOn(distributorManagementFacade, 'loadContacts');
      spyOn(translocoService, 'translateObject')
        .withArgs('distributorManagement.distributorsGrid.loadContactsFailure' as any)
        .and.returnValue(<any>'Failed to load contacts')
      spyOn(toastService, 'error');

      component.loadAllContacts();
      isLoadContactsFailureSubject.next(true);
      tick(100);

      expect(component.allContacts).toEqual([]);
      expect(toastService.error).toHaveBeenCalledWith('Failed to load contacts');
    }));
  });

  describe('Add distributor', () => {
    it('should display the add distributor button in the toolbar', () => {
      fixture = TestBed.createComponent(DistributorsGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.gridOptions.toolbarOptions.items[1]).toEqual(
        jasmine.objectContaining({ ...defaultCreateToolbarItem })
      );
    });

    it('should route to the add distributor page when the add distributor button is clicked', () => {
      fixture = TestBed.createComponent(DistributorsGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      const router = TestBed.inject(Router);
      spyOn(router, 'navigate');
      component.gridOptions.toolbarOptions.items[1].itemClicked(null);

      expect(router.navigate).toHaveBeenCalledWith(['mydistributors/add']);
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

      spyOn(distributorManagementFacade, 'deleteRelationship');
      distributorManagementFacade.isDeletedRelationshipSuccess$ = isDeletedRelationshipSuccessSubject.asObservable();
      distributorManagementFacade.isDeletedRelationshipFailure$ = isDeletedRelationshipFailureSubject.asObservable();
    });

    it('should show disable tooltip text on hover delete button when no row selected', () => {
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translateObject' as any)
        .withArgs('distributorManagement.distributorsGrid.disableDeleteTooltip')
        .and.returnValue('Select a distributor to remove' as any);

      let emit;
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      mepGrid.gridOptions.toolbarOptions.items[0].tooltipText$.subscribe((tooltipText) => (emit = tooltipText));

      expect(emit).toEqual('Select a distributor to remove');
    });

    it('should show disable tooltip text on hover delete button when submitted status distributor is selected', () => {
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translateObject' as any)
        .withArgs('distributorManagement.distributorsGrid.disableDeleteTooltipOnSubmittedStatus')
        .and.returnValue('Submitted distributors cannot be removed' as any);

      let emit;
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      mepGrid.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ status: RelationshipStatus.Submitted }] });
      mepGrid.gridOptions.toolbarOptions.items[0].tooltipText$.subscribe((tooltipText) => (emit = tooltipText));

      expect(emit).toEqual('Submitted distributors cannot be removed');
    });

    it('should show delete tooltip text on hover delete button when approved/rejected distributor is selected', () => {
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translateObject' as any)
        .withArgs('distributorManagement.distributorsGrid.deleteTooltip')
        .and.returnValue('Remove Distributor' as any);

      let emit;
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      mepGrid.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ status: RelationshipStatus.Approved }] });
      mepGrid.gridOptions.toolbarOptions.items[0].tooltipText$.subscribe((tooltipText) => (emit = tooltipText));

      expect(emit).toEqual('Remove Distributor');
    });

    it('should disable delete button when no row selected', () => {
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translateObject' as any)
        .withArgs('distributorManagement.distributorsGrid.disableDeleteTooltip')
        .and.returnValue('Select a distributor to remove' as any);

      let emit;
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      mepGrid.gridOptions.toolbarOptions.items[0].disableItem$.subscribe((disabled) => (emit = disabled));

      expect(emit).toBeTruthy();
    });

    it('should disable delete button when submitted distributor is selected', () => {
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translateObject' as any)
        .withArgs('distributorManagement.distributorsGrid.disableDeleteTooltipOnSubmittedStatus')
        .and.returnValue('Submitted distributors cannot be removed' as any);

      let emit;
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      mepGrid.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ status: RelationshipStatus.Submitted }] });
      mepGrid.gridOptions.toolbarOptions.items[0].disableItem$.subscribe((disabled) => (emit = disabled));

      expect(emit).toBeTruthy();
    });

    it('should enable delete button when approved/rejected distributor is selected', () => {
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translateObject' as any)
        .withArgs('distributorManagement.distributorsGrid.deleteTooltip')
        .and.returnValue('Remove Distributor' as any);

      let emit;
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      mepGrid.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ status: RelationshipStatus.Approved }] });
      mepGrid.gridOptions.toolbarOptions.items[0].disableItem$.subscribe((tooltipText) => (emit = tooltipText));

      expect(emit).toBeFalsy();
    });

    it('should remove selected distributor when delete button is clicked and call distributor deleted operation from facade', fakeAsync(() => {
      fixture = TestBed.createComponent(DistributorsGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      mepGrid.gridOptions.onSelectionChanged(<any>{
        selectedRowsData: [{ id: '123', distributor: { id: '1', status: RelationshipStatus.Approved } }],
      });

      const mockReload = jasmine.createSpy("reload").and.returnValue(Promise.resolve(true));
      component.mepGrid = <any>{
        dxGrid: {
          instance: {
            getDataSource: jasmine.createSpy("getDataSource").and.returnValue({
              reload: mockReload
            })
          }
        },
      };

      mepGrid.gridOptions.toolbarOptions.items[0].itemClicked({});
      isDeletedRelationshipSuccessSubject.next(true);

      tick(100);

      expect(distributorManagementFacade.deleteRelationship).toHaveBeenCalledWith('123');
    }));

    it('should show success information when distributor successfully deleted', fakeAsync(() => {
      const toastService = TestBed.inject(ToastService);
      spyOn(toastService, 'success');
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translateObject').and.callFake((key) => {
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

      const mockReload = jasmine.createSpy("reload").and.returnValue(Promise.resolve(true));
      component.mepGrid = <any>{
        dxGrid: {
          instance: {
            getDataSource: jasmine.createSpy("getDataSource").and.returnValue({
              reload: mockReload
            })
          }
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
      spyOn(toastService, 'error');
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translateObject').and.callFake((key) => {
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
          clearSelection: jasmine.createSpy('clearSelection'),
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

      const mockReload = jasmine.createSpy("reload").and.returnValue(Promise.resolve(true));
      component.mepGrid = <any>{
        dxGrid: {
          instance: {
            getDataSource: jasmine.createSpy("getDataSource").and.returnValue({
              reload: mockReload
            })
          }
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
          clearSelection: jasmine.createSpy('clearSelection'),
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

      let loadContactsSpy = spyOn(distributorManagementFacade, "loadContacts").withArgs(1, 100).and.returnValue();
      distributorManagementFacade.contacts$ = concat(of(undefined), of(mockContacts));

      fixture = TestBed.createComponent(DistributorsGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const mockReload = jasmine.createSpy("reload").and.returnValue(Promise.resolve(true));
      component.mepGrid = <any>{
        dxGrid: {
          instance: {
            getDataSource: jasmine.createSpy("getDataSource").and.returnValue({
              reload: mockReload
            })
          }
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

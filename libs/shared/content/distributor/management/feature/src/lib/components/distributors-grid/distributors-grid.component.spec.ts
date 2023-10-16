import { ErpVendorResponse, MyDistributor, Paginated } from '@hcworkspace/shared/content/distributor/management/model';
import { By } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { ComponentFixture, TestBed, fakeAsync, tick, waitForAsync } from '@angular/core/testing';
import { EMPTY, of, throwError } from 'rxjs';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';

import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { DistributorsGridComponent } from './distributors-grid.component';
import { DistributorsGridConfig } from './configuration/distributors-grid.config';
import {
  DistributorManagementFacade,
  DistributorManagementService,
} from '@hcworkspace/shared/content/distributor/management/data-access';
import { DistributorStatus } from '@hcworkspace/shared/content/distributor/management/model';
import { defaultCreateToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { StateService } from '../../application-services/state.service';
import { ContractorIntegrationService } from 'libs/shared/content/distributor/management/data-access/src/lib/services/contractor-integration.service';

describe('DistributorsGridComponent', () => {
  let component: DistributorsGridComponent;
  let fixture: ComponentFixture<DistributorsGridComponent>;

  const mockDistributors = [
    {
      distributorId: '1',
      name: 'example1',
      status: DistributorStatus.Approved
    },
    {
      distributorId: '2',
      name: 'example2',
      status: DistributorStatus.Submitted
    }
  ] as MyDistributor[];

  const mockResponse = {
    items : mockDistributors,
    itemCount: 3,
    totalPages: 1,
    totalItems: 3,
    pageNumber: 1,
    pageSize: 1
  } as any;

  const mockErpVendorsResponse = {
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
    totalPages: 2
  } as Paginated<ErpVendorResponse>;

  beforeEach(
    waitForAsync(() => {
      const mockGridOptions = <MEPGridOptions>{
        columns: [{ dataField: 'distributorId' }],
        editing: {},
      };

      const gridConfigStub = MockService(DistributorsGridConfig, {
        getGridOptions: () => {
          return mockGridOptions;
        },
      });

      const routerStub = MockService(Router);

      const distributorManagementFacadeStub = MockService(DistributorManagementFacade, {
        myDistributors$: EMPTY,
        erpVendors$: EMPTY,
        approvedDistributors$: EMPTY,
        loadMyDistributors() {},
        distributorDeleted() {},
      });

      const distributorManagementServiceStub = MockService(DistributorManagementService, {
        deleteDistributor: () => EMPTY,
        getMyDistributors: () => EMPTY
      });

      const contractorIntegrationServiceStub = MockService(ContractorIntegrationService, {
        getErpVendors: () => EMPTY
      });

      const toastServiceStub = MockService(ToastService, {
        success: () => {},
        error: () => {},
      });

      const stateServiceStub = MockService(StateService, {
        isVendorCodeVisible$: EMPTY,
        isSendToERPEnabled$: EMPTY,
      });

      TestBed.configureTestingModule({
        imports: [TranslocoTestingModule],
        declarations: [DistributorsGridComponent, MockComponent(MEPGridComponent), MockDirective(SpinnerDirective)],
        providers: [
          { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
          { provide: DistributorsGridConfig, useFactory: () => gridConfigStub },
          { provide: Router, useFactory: () => routerStub },
          { provide: DistributorManagementFacade, useFactory: () => distributorManagementFacadeStub },
          { provide: ToastService, useFactory: () => toastServiceStub },
          { provide: DistributorManagementService, useFactory: () => distributorManagementServiceStub },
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
    it('should allow grid editing when allowUpdating is true', () => {
      const stateService = TestBed.inject(StateService);
      stateService.isVendorCodeVisible$ = of(true);
      stateService.isSendToERPEnabled$ = of(true);

      fixture = TestBed.createComponent(DistributorsGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);

      expect(mepGrid.gridOptions.editing.allowUpdating).toEqual(true);
    });

    it('should not allow grid editing when allowUpdating is false', () => {
      const stateService = TestBed.inject(StateService);
      stateService.isVendorCodeVisible$ = of(false);
      stateService.isSendToERPEnabled$ = of(true);

      fixture = TestBed.createComponent(DistributorsGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);

      expect(mepGrid.gridOptions.editing.allowUpdating).toEqual(false);
    });

    it('should exclude vendorCode column from grid when it is configured not to show it', () => {
      const stateService = TestBed.inject(StateService);
      stateService.isVendorCodeVisible$ = of(false);
      stateService.isSendToERPEnabled$ = of(false);

      fixture = TestBed.createComponent(DistributorsGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);

      expect(mepGrid.gridOptions.columns.find(column => column.dataField === 'vendorCode')).toEqual(undefined);
    });
  });

  describe('Load Distributors', () => {
    [{}, {pageNumber:1, pageSize: 20}].forEach((pagination) => {
      it(`should call the loadDistributor with pageNumber=${pagination.pageNumber} and pageSize=${pagination.pageSize}`, () => {
        let loadDistributorsSpy;
        const fixture = TestBed.createComponent(DistributorsGridComponent);
        const component = fixture.componentInstance;

        const distributorManagementFacade = TestBed.inject(DistributorManagementFacade);

        if(pagination.pageNumber && pagination.pageSize) {
          loadDistributorsSpy = spyOn(distributorManagementFacade, "loadMyDistributors")
            .withArgs(pagination.pageNumber, pagination.pageSize).and.returnValue();
          distributorManagementFacade.myDistributors$ = of(mockResponse);

          component.loadDistributors({skip: 0, take: pagination.pageSize} as any);
        } else {
          loadDistributorsSpy = spyOn(distributorManagementFacade, "loadMyDistributors")
            .withArgs(1, 100).and.returnValue();
          distributorManagementFacade.myDistributors$ = of(mockResponse);

          component.loadDistributors({skip: 0, take: 100} as any);
        }

        fixture.detectChanges();

        if(pagination.pageNumber && pagination.pageSize) {
          expect(loadDistributorsSpy).toHaveBeenCalledWith(1, 20);
        } else {
          expect(loadDistributorsSpy).toHaveBeenCalledWith(1, 100);
        }
      });

      it('should return valid data', () => {
        const fixture = TestBed.createComponent(DistributorsGridComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        const distributorManagementService = TestBed.inject(DistributorManagementService);
        spyOn(distributorManagementService, "getMyDistributors")
          .withArgs(1, 99).and.returnValue(
            of({
              items: [...mockDistributors],
              pageSize: 1,
              totalItems: 2,
            } as Paginated<MyDistributor>)
          );

      component.loadDistributors({skip: 0, take: 99} as any)
        .then((result) => {
          expect(result).toEqual({
            data: mockDistributors,
            totalCount: 2,
          });
        });
      });
    });

    it('should empty list and set total count to 0 on error', () => {
      const fixture = TestBed.createComponent(DistributorsGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const distributorManagementFacade = TestBed.inject(DistributorManagementFacade);
      spyOn(distributorManagementFacade, 'loadMyDistributors').and.returnValue();
      distributorManagementFacade.myDistributors$ = of(null);

      component
        .loadDistributors({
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
  });

  describe('Load Erp Vendors', () => {
    it('should GET the loadErpVendors and returns data', () => {
      const stateService = TestBed.inject(StateService);
      stateService.isVendorCodeVisible$ = of(true);
      stateService.isSendToERPEnabled$ = of(true);

      fixture = TestBed.createComponent(DistributorsGridComponent);
      component = fixture.componentInstance;

      const distributorManagementFacade = TestBed.inject(DistributorManagementFacade);
      let loadErpVendorsSpy = spyOn(distributorManagementFacade, "loadErpVendors")
        .withArgs(1, 100).and.returnValue();
      distributorManagementFacade.erpVendors$ = of(mockErpVendorsResponse);

      fixture.detectChanges();

      expect(loadErpVendorsSpy).toHaveBeenCalledWith(1, 100);
    });

    it('the GET erpVendors should return empty list when no one items were fund', () => {
      const stateService = TestBed.inject(StateService);
      stateService.isVendorCodeVisible$ = of(true);
      stateService.isSendToERPEnabled$ = of(true);

      fixture = TestBed.createComponent(DistributorsGridComponent);
      component = fixture.componentInstance;

      const distributorManagementFacade = TestBed.inject(DistributorManagementFacade);
      let loadErpVendorsSpy = spyOn(distributorManagementFacade, 'loadErpVendors').and.returnValue();
      distributorManagementFacade.erpVendors$ = of(null);

      fixture.detectChanges();

      expect(component.erpVendors).toEqual([]);
      expect(loadErpVendorsSpy).toHaveBeenCalledWith(1, 100);
    });
  });

  describe('renderTemplate', () => {
    it('should render the correct template for given item data', () => {
      const itemData = {
          erpVendorCode: 'testCode',
          name: 'testName'
      };

      const template = component.renderTemplate(itemData);

      expect(template.children[0].tagName).toBe('B');
      expect(template.children[0].textContent).toBe('testCode');
      expect(template.children[1].tagName).toBe('DIV');
      expect(template.children[1].textContent).toBe('testName');
      expect(template.children[1].className).toBe('erp-vendor-name');
    });
  });

  describe('onEditorPreparing', () => {
    it('should configure the editor for "vendorCode" dataField', () => {
      const mockEvent = {
          dataField: 'vendorCode',
          editorName: '',
          editorOptions: {}
      } as any;

      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translateObject' as any)
        .withArgs('distributorManagement.erpVendrCodePlaceholder')
        .and.returnValue('ERP Place Holder Test' as any);

      component.onEditorPreparing(mockEvent);

      expect(mockEvent.editorName).toBe('dxSelectBox');
      expect(mockEvent.editorOptions.placeholder).toBe('ERP Place Holder Test');
      expect(mockEvent.editorOptions.searchEnabled).toBe(true);
      expect(mockEvent.editorOptions.acceptCustomValue).toBe(true);
    });

    it('should not modify editor options for non "vendorCode" dataField', () => {
      const mockEvent = {
          dataField: 'someOtherField',
          editorName: '',
          editorOptions: {}
      };

      component.onEditorPreparing(mockEvent);

      expect(mockEvent.editorName).toBe('');
      expect(mockEvent.editorOptions).toEqual({});
    });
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
      mepGrid.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ status: DistributorStatus.Submitted }] });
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
      mepGrid.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ status: DistributorStatus.Approved }] });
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
      mepGrid.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ status: DistributorStatus.Submitted }] });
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
      mepGrid.gridOptions.onSelectionChanged(<any>{ selectedRowsData: [{ status: DistributorStatus.Approved }] });
      mepGrid.gridOptions.toolbarOptions.items[0].disableItem$.subscribe((tooltipText) => (emit = tooltipText));

      expect(emit).toBeFalsy();
    });

    it('should remove selected distributor when delete button is clicked', fakeAsync(() => {
      const distributorManagementService = TestBed.inject(DistributorManagementService);
      spyOn(distributorManagementService, 'deleteDistributor').withArgs('123').and.returnValue(of(false));

      fixture = TestBed.createComponent(DistributorsGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      mepGrid.gridOptions.onSelectionChanged(<any>{
        selectedRowsData: [{ distributorId: '1', relationshipId: '123', status: DistributorStatus.Approved }],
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

      tick(100);

      expect(distributorManagementService.deleteDistributor).toHaveBeenCalledWith('123');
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
      const distributorManagementService = TestBed.inject(DistributorManagementService);
      spyOn(distributorManagementService, 'deleteDistributor').withArgs('1').and.returnValue(of(false));

      fixture = TestBed.createComponent(DistributorsGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      mepGrid.gridOptions.onSelectionChanged(<any>{
        selectedRowsData: [{ distributorId: '123', relationshipId: '1', status: DistributorStatus.Approved }],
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

      const distributorManagementService = TestBed.inject(DistributorManagementService);
      spyOn(distributorManagementService, 'deleteDistributor')
        .withArgs('1')
        .and.returnValue(throwError('failed to delete distributor'));
      fixture = TestBed.createComponent(DistributorsGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      mepGrid.gridOptions.onSelectionChanged(<any>{
        selectedRowsData: [{ distributorId: '123', relationshipId: '1', status: DistributorStatus.Approved }],
      });

      mepGrid.gridOptions.toolbarOptions.items[0].itemClicked({});
      fixture.detectChanges();

      expect(toastService.error).toHaveBeenCalledWith('Failed to remove distributor');
    });

    it('should clear selected distributor when delete distributor is failed', () => {
      const distributorManagementService = TestBed.inject(DistributorManagementService);
      spyOn(distributorManagementService, 'deleteDistributor')
        .withArgs('1')
        .and.returnValue(throwError('failed to delete distributor'));
      fixture = TestBed.createComponent(DistributorsGridComponent);
      fixture.detectChanges();
      fixture.componentInstance.mepGrid.dxGrid = <any>{
        instance: {
          clearSelection: jasmine.createSpy('clearSelection'),
        },
      };

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      mepGrid.gridOptions.onSelectionChanged(<any>{
        selectedRowsData: [{ distributorId: '123', relationshipId: '1', status: DistributorStatus.Approved }],
      });

      mepGrid.gridOptions.toolbarOptions.items[0].itemClicked({});
      fixture.detectChanges();

      expect(fixture.componentInstance.mepGrid.dxGrid.instance.clearSelection).toHaveBeenCalled();
    });

    it('should hide the progress indicator on success', fakeAsync(() => {
      const distributorManagementService = TestBed.inject(DistributorManagementService);
      spyOn(distributorManagementService, 'deleteDistributor').withArgs('1').and.returnValue(of(false));

      fixture = TestBed.createComponent(DistributorsGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      mepGrid.gridOptions.onSelectionChanged(<any>{
        selectedRowsData: [{ distributorId: '123', relationshipId: '1', status: DistributorStatus.Approved }],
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

      tick(100);

      fixture.detectChanges();
      spinnerStates.push(component.showBusy);

      expect(spinnerStates).toEqual([true, false]);
    }));

    it('should hide progress indicator when delete distributor is failed', () => {
      const distributorManagementService = TestBed.inject(DistributorManagementService);
      spyOn(distributorManagementService, 'deleteDistributor')
        .withArgs('1')
        .and.returnValue(throwError('failed to delete distributor'));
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
        selectedRowsData: [{ distributorId: '123', relationshipId: '1', status: DistributorStatus.Approved }],
      });

      const spinnerStates = [];
      component.showBusy = true;
      spinnerStates.push(component.showBusy);

      mepGrid.gridOptions.toolbarOptions.items[0].itemClicked({});
      fixture.detectChanges();
      spinnerStates.push(component.showBusy);

      expect(spinnerStates).toEqual([true, false]);
    });

    it('should call  distributor deleted when distributor successfully deleted', fakeAsync(() => {
      const distributorManagementService = TestBed.inject(DistributorManagementService);
      spyOn(distributorManagementService, 'deleteDistributor').withArgs('1').and.returnValue(of(false));
      const distributorManagementFacade = TestBed.inject(DistributorManagementFacade);
      spyOn(distributorManagementFacade, 'distributorDeleted');

      fixture = TestBed.createComponent(DistributorsGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      mepGrid.gridOptions.onSelectionChanged(<any>{
        selectedRowsData: [{ distributorId: '123', relationshipId: '1', status: DistributorStatus.Approved }],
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

      tick(100);

      fixture.detectChanges();

      expect(distributorManagementFacade.distributorDeleted).toHaveBeenCalledTimes(1);
    }));
  });
});

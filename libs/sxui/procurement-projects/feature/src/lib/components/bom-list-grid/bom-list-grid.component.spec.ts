import { MEPToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { StateService } from '../../application-services/state.service';
import { DialogService } from '@ngneat/dialog';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { MockComponent, MockService } from 'ng-mocks';

import { BomListGridComponent } from './bom-list-grid.component';
import { BomListGridConfig } from './configuration/bom-list-grid-config';
import { TRANSLOCO_CONFIG, TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { By } from '@angular/platform-browser';
import {
  CreateBomSignalRReceiverService,
  SxuiProjectsFacade
} from '@hcworkspace/sxui/procurement-projects/data-access';
import { BehaviorSubject, EMPTY, of, Subject } from 'rxjs';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import {
  BomLineResponse,
  BomModel,
  CrossReference,
  OrderLineModel,
  Pricing,
  Product,
  Supplier,
  WorkBreakDown
} from '@hcworkspace/sxui/procurement-projects/model';
import { Paginated } from '@hcworkspace/shared/content/distributor/management/model';
import {
  defaultDialogOptions,
  MEPDialogOptions,
  MepDialogService
} from '@hcworkspace/shared/user-interface/mep-dialog';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';

describe('BomListGridComponent', () => {
  let component: BomListGridComponent;
  let fixture: ComponentFixture<BomListGridComponent>;
  let createBomToolbarItem: MEPToolbarItem;
  let deleteBomToolbarItem: MEPToolbarItem;
  let mockBomLine: BomLineResponse;
  let mockBomLines: Paginated<BomLineResponse>;
  let translocoScopeKey: string;

  const mockBom1 = {
    id: '1',
    name: 'test BOM',
    description: 'Description of the test BOM',
    applicationName: 'MEP',
    createDate: new Date(),
    createdBy: 'John',
    lastUpdatedDate: new Date(),
    projectId: 'id',
  } as BomModel;

  const mockBoms = {
    itemCount: 1,
    items: [
      mockBom1
  ] as BomModel[],
    pageNumber: 1,
    pageSize: 1,
    totalItems: 1,
    totalPages: 1
  } as Paginated<BomModel>;

  beforeEach(async () => {
    translocoScopeKey = 'procurementProjects.projectDetails.bomListGrid';
    mockBomLine = {
      id: 'id',
      catalog: 'catalog-1',
      bomId: 'bomId',
      lastUpdatedDate: new Date(),
      orderLines: [
        {
          id: 'orderLine-id',
          isDeleted: false,
          orderId: 'order-id',
          quantity: 1,
        } as OrderLineModel,
      ] as OrderLineModel[],
      pricing: {
        uomQuantity: 1,
        sourcePrice: 10,
        supplierPrice: 1000,
        unitPrice: 1000,
      } as Pricing,
      product: {
        description: 'description',
        manufacturerName: 'manufacturer-name',
        type: 'type',
        size: 'size',
      } as Product,
      quantity: 20,
      references: [
        {
          source: 'CatalogNumber',
          identifier: 'identifier',
        } as CrossReference,
      ] as CrossReference[],
      supplier: {
        id: 'supplier-id',
        name: 'supplier-name',
        accountNumber: 'account-number',
      } as Supplier,
      workBreakdown: {
        phase: 'phase',
        costCode: 'costCode',
      } as WorkBreakDown,
    } as BomLineResponse;

    mockBomLines = {
      itemCount: 2,
      items: [mockBomLine] as BomLineResponse[],
      pageNumber: 1,
      pageSize: 1,
      totalItems: 1,
      totalPages: 1,
    } as Paginated<BomLineResponse>;

    const mockGridOptions = <MEPGridOptions>{
      columns: [{ dataField: 'name' }, { dataField: 'description' }],
      onContentReady: undefined,
    };
    const gridConfigStub = MockService(BomListGridConfig, {
      getGridOptions: () => {
        return mockGridOptions;
      },
    });

    const sxuiProjectsFacade: SxuiProjectsFacade = <any>{
      selectedProject$: of(<ProjectResponse>{}),
      isDeleteBomSuccess$: of(),
      boms$: EMPTY,
      loadBoms: EMPTY,
      deleteBom: () => {},
      loadBoms() { },
      selectedProjectId$: EMPTY,
    };

    const dialogServiceStub = <any>{
      open() { },
      closeAll() { }
    };

    const mepDialogServiceStub = <any>{
      customDialog: () => ({ afterClosed$: EMPTY })
    }

    const signalRServiceStub = MockService(CreateBomSignalRReceiverService, {
      createBomRequest: new BehaviorSubject<string>('aaaa'),
      createBomSuccessSubject: new BehaviorSubject<string>(undefined),
      createBomSuccess$: new Subject<string>().asObservable(),
      createBomFailed$: new BehaviorSubject<string>('aaaa'),
      bomResultReceivingSubject: new BehaviorSubject<boolean>(false)
    });

    const stateServiceStub = MockService(StateService, {
      applicationName: 'app-name',
      isCreateOrdersFailure$: EMPTY,
      isCreateOrdersSuccess$: EMPTY,
      isPublishItemsForDistributorPricingFailure$: EMPTY,
      isPublishItemsForDistributorPricingSuccess$: EMPTY,
      sessionToken$: EMPTY,
      userId$: EMPTY,
      isDigitalOrdersEnabled$: of(false),
      isCreateBomEnabled$: of(true),
      createOrders: () => { },
      publishItemsForDistributorPricing: () => { }
    })

    const toastServiceStub = MockService(MepToastService, {
      success: () => {},
      error: () => {}
    });

    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [BomListGridComponent, MockComponent(MEPGridComponent)],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: BomListGridConfig, useFactory: () => gridConfigStub },
        { provide: SxuiProjectsFacade, useFactory: () => sxuiProjectsFacade },
        { provide: DialogService, useFactory: () => dialogServiceStub },
        { provide: MepDialogService, useFactory: () => mepDialogServiceStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: CreateBomSignalRReceiverService, useFactory: () => signalRServiceStub },
        { provide: MepToastService, useFactory: () => toastServiceStub }
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(BomListGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    createBomToolbarItem = fixture.componentInstance.gridOptions.toolbarOptions.items.find(
      (i) => i.id === "createNewBom"
    );
    deleteBomToolbarItem = fixture.componentInstance.gridOptions.toolbarOptions.items.find(
      (i) => i.id === "deleteBom"
    )
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Grid options', () => {
    it('should set the grid dataSource', () => {
      const sxuiProjectsFacade = TestBed.inject(SxuiProjectsFacade);
      sxuiProjectsFacade.boms$ = of(mockBoms);
      sxuiProjectsFacade.selectedProject$ = of(<ProjectResponse>{ name: 'test-project' });
      const fixture = TestBed.createComponent(BomListGridComponent);
      fixture.detectChanges();
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.gridOptions.dataSource).toEqual(mockBoms.items);
    });

    it('should set the right columns for the grid and the editing mode to cell', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      const dataFields = ['name', 'description'];

      dataFields.forEach((dataField, index) => {
        expect(mepGrid.gridOptions.columns[index].dataField).toEqual(dataField);
      });
      expect(mepGrid.gridOptions.editing.mode).toEqual('cell');
    });

    it('should set the "No Data" message when there is no data available', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.gridOptions.noDataText).toEqual('en.procurementProjects.projectDetails.bomListGrid.noData');
    });

    it('should handle create new bom click from the toolbar', () => {
      spyOn(component, 'onCreateNewBomClicked')
      createBomToolbarItem.itemClicked({});

      fixture.detectChanges();

      expect(component.onCreateNewBomClicked).toHaveBeenCalled();
    })
  });

  describe('SignalR events', () => {

    it('should react to BOM create success', () => {
      spyOn(component, 'closeDialog')
      const signalR = TestBed.inject(CreateBomSignalRReceiverService);
      signalR.createBomSuccessSubject = new BehaviorSubject<string>(undefined)
      signalR.createBomSuccess$ = signalR.createBomSuccessSubject.asObservable()
      component.ngOnInit();
      fixture.detectChanges();

      component.onCreateNewBomClicked();

      signalR.createBomSuccessSubject.next("7f882a5c-dc14-4248-b85d-059a9dec1b7c")

      expect(component.closeDialog).toHaveBeenCalled();
    });

    it('should react to BOM create failure', () => {
      spyOn(component, 'closeDialog')
      createBomToolbarItem.itemClicked({});
      const signalR = TestBed.inject(CreateBomSignalRReceiverService);
      signalR.createBomFailedSubject = new BehaviorSubject<string>(undefined)
      signalR.createBomFailed$ = signalR.createBomFailedSubject.asObservable()

      fixture.detectChanges();
      signalR.createBomFailed$ = of('12345');

      expect(component.closeDialog).toHaveBeenCalledTimes(0);
    });

  });

  it('should call closeAll on ngOnDestroy so all open dialogs are closed when paging changes', () => {
    const dialogService = TestBed.inject(DialogService);

    const dialogSpy = spyOn(dialogService, 'closeAll');

    component.ngOnDestroy();

    expect(dialogSpy).toHaveBeenCalled();
  });

  describe('onRowSelect', () => {
    it('should set tooltip message and disabled state for the delete button, and select a BOM that needs to be deleted', () => {
      const selectedBom = [{ id: '1', name: 'bom-a' } as BomModel];
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate')

      const toolBarDeleteButtonDisabledSpy = spyOn(component.toolbarDeleteItemDisabled$, 'next')
      component.onRowSelect(selectedBom);
      fixture.detectChanges();

      expect(toolBarDeleteButtonDisabledSpy).toHaveBeenCalledWith(false);
      expect(translocoService.translate).toHaveBeenCalledWith(`${translocoScopeKey}.deleteBomTooltipText`);
      expect(component.selectedBom).toEqual(selectedBom[0]);
    });
  });

  describe('displayDeleteDialog', () => {
    it('should return custom dialog with options on displayDeleteDialog call', () => {
      const dialogService = TestBed.inject(MepDialogService);
      const dialogSpy = spyOn(dialogService, 'customDialog');

      component.displayDeleteDialog();

      expect(dialogSpy).toHaveBeenCalledWith({
        title: `en.${component.bomListGridTranslationKey}.deleteBom`,
        message: `en.${component.bomListGridTranslationKey}.deleteBomPermanently`,
        primaryButtonText: `en.${component.bomListGridTranslationKey}.yesDelete`,
        secondaryButtonText: `en.${component.bomListGridTranslationKey}.cancel`,
        dialogWidth: '307px',
        isCloseDisabled: defaultDialogOptions.isCloseDisabled,
        dialogHeight: defaultDialogOptions.dialogHeight,
        dialogMinHeight: defaultDialogOptions.dialogMinHeight,
      } as MEPDialogOptions);
    });
  });

  describe('displayDeleteWarningDialog', () => {
    it('should return customDialog with options on displayDeleteWarningDialog call', () => {
      const dialogService = TestBed.inject(MepDialogService);
      const dialogSpy = spyOn(dialogService, 'customDialog');

      component.displayDeleteWarningDialog();

      expect(dialogSpy).toHaveBeenCalledWith({
        title: `en.${component.bomListGridTranslationKey}.cannotDeleteBOM`,
        message: `en.${component.bomListGridTranslationKey}.deleteBomWarning`,
        secondaryButtonText: `en.${component.bomListGridTranslationKey}.close`,
        dialogWidth: '307px',
        isCloseDisabled: defaultDialogOptions.isCloseDisabled,
        dialogHeight: defaultDialogOptions.dialogHeight,
        dialogMinHeight: defaultDialogOptions.dialogMinHeight,
      } as MEPDialogOptions);
    });
  })

  describe('reloadGridOnDelete', () => {
    it('should call reloadGridOnDelete once BOM was successfully delete', fakeAsync(() => {
      const sxuiProjectsFacade = TestBed.inject(SxuiProjectsFacade);
      sxuiProjectsFacade.selectedProjectId$ = of('id');
      sxuiProjectsFacade.isDeleteBomSuccess$ = of();
      const loadBomsSpy = spyOn(sxuiProjectsFacade, 'loadBoms');
      const toastService = TestBed.inject(MepToastService);
      toastService.success = jasmine.createSpy('success');

      fixture.componentInstance.mepGrid = <any>{
        dxGrid: {
          instance: {
            refresh: jasmine.createSpy('refresh'),
          },
        },
      };

      component.reloadGridOnDelete();

      expect(loadBomsSpy).toHaveBeenCalled();
      expect( fixture.componentInstance.mepGrid.dxGrid.instance.refresh).toHaveBeenCalled();
      expect(toastService.success).toHaveBeenCalledWith(`en.${translocoScopeKey}.deleteBOMSuccessMessage`);
    }));
  })

  describe('selectedProjectId$ subscription', () => {
    it('should set selectedProjectId on selectedProjectId$ trigger', () => {
      const projId = 'id';
      const sxuiProjectsFacade = TestBed.inject(SxuiProjectsFacade);
      sxuiProjectsFacade.selectedProjectId$ = of(projId);

      component.ngOnInit();

      expect(component.selectedProjectId).toEqual(projId);
    });
  });

  describe('selectedProjectId$ subscription', () => {
    it('should set selectedProjectId on selectedProjectId$ trigger', fakeAsync(() => {
      let isDeleteBomSuccessSubject: Subject<any> = new Subject<any>;
      const projectsFacade = TestBed.inject(SxuiProjectsFacade);

      projectsFacade.isDeleteBomSuccess$ = isDeleteBomSuccessSubject.asObservable();
      const reloadSpy = spyOn(component, 'reloadGridOnDelete')
      component.ngOnInit();
      isDeleteBomSuccessSubject.next()
      tick()
      expect(reloadSpy).toHaveBeenCalled();
    }));
  });

  describe('deleteBomToolbarItem', () => {
    it('should handle delete bom click from the toolbar', () => {
      spyOn(component, 'checkBomAssociationWithOrders')
      deleteBomToolbarItem.itemClicked({});

      fixture.detectChanges();

      expect(component.checkBomAssociationWithOrders).toHaveBeenCalled();
    })
  })

  describe('checkBomAssociationWithOrders', () => {
    it('should handle delete bom click from the toolbar', () => {});
  })
});

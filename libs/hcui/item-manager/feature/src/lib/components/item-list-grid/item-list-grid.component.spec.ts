import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { MEPGridComponent, MEPTemplateDirective } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockComponent, MockDirective } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { ItemListGridConfigFactory } from './configuration/item-list-grid-config-factory';
import { ItemListGridComponent } from './item-list-grid.component';
import { ToastService } from '@hcworkspace/utils-common';
import { CustomItemFormModel, ItemManagerFacade } from '@hcworkspace/hcui/item-manager/data-access';
import { MEPToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';

describe('ItemListGridComponent', () => {
  let itemManagerFacadeStub;

  const stateServiceStub = {
    contentViewType$: of(ContentViewType.NAMechanical),
    get featureWBS$() {
      return of(true);
    },
    userId$: EMPTY,
    customerWbsNodes$: of(),
    deletedWbsNodes$: of(),
  };

  const gridConfig = <any>{
    options: <any>{
      editing: {
        mode: undefined,
      },
      scrolling: {
        showScrollbar: undefined,
      },
      filterRow: undefined,
      paging: {
        pageSize: undefined,
      },
      sorting: {
        mode: undefined
      },
      onContentReady: undefined,
      onEditorPreparing: undefined,
      onToolbarPreparing: undefined,
      onOptionChanged: undefined,
      onSelectionChanged: undefined,
      onRowRemoved: undefined,
      columns: [
        {
          dataField: 'catalog',
        },
      ],
      stateStoring: { storageKey: '' },
    },
  };

  const toastServiceStub: ToastService = <any>{
    createToast(): any {},
  };

  const gridConfigFactoryStub = {
    getGridOptions() {
      return gridConfig.options;
    },
    getSourceFilterValues() {},
  };

  beforeEach(() => {
    itemManagerFacadeStub = <any>{
      childFolders$: of([]),
      currentFolderInfo$: of(),
      partList$: of([]),
      selectedItemId$: of(),
      selectedPartName$: of(),
      activeArea$: of({}),
      itemListLoaded$: of(false),
      itemListPartsLoaded$: of(false),
      createCustomItemModalState$: of(),
      loadFolder() { },
      saveFolder() { },
      editFolder() { },
      setSelectedArea() { },
      setSelectedItem() { },
      loadItemList() {},
      loadItemListParts() {},
      setHeader(header: string) {},
      setBreadcrumbs(breadcrumbs: string) { },
      setToolbarItems(toolbarItems: MEPToolbarItem[]) {},
      onOpen() {},
      closeCreateCustomItemModal() {},
      setClearForm(clearForm: boolean) {},
      updateCreateItemFormState(event) {},
      createCustomItem(customItem: CustomItemFormModel) {},
      loadManufacturersList(){},
      loadItemTypesList(){},
      loadMaterialsList(){},
      resetFolderState() { },
      editCustomItem() {},
      openCreateCustomItemModal() {}
    };

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [
        ItemListGridComponent,
        MockComponent(MEPGridComponent),
        MockDirective(MEPTemplateDirective),
      ],
      providers: [
        { provide: ItemManagerFacade, useFactory: () => itemManagerFacadeStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: ItemListGridConfigFactory, useFactory: () => gridConfigFactoryStub },
        { provide: ToastService, useFactory: () => toastServiceStub },
      ],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(ItemListGridComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should set alive to false when ngOnDestroy() is called', () => {
    const fixture = TestBed.createComponent(ItemListGridComponent);
    const component = fixture.componentInstance;

    component.ngOnDestroy();
    fixture.detectChanges();

    expect(component.isAlive).toBeFalsy();
  });

  it('should set specific configuration to the grid', () => {
    const stateservice = TestBed.inject(StateService);
    stateservice.contentViewType$ = of(ContentViewType.NAElectrical);

    const fixture = TestBed.createComponent(ItemListGridComponent);
    const component = fixture.componentInstance;

    component.mepGrid = <any>{
      dxGrid: {
        instance: {
          repaint: jasmine.createSpy('repaint'),
        },
      },
    };

    component.itemListParts$ = of({} as any);

    fixture.detectChanges();

    const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
    expect(mepGrid).toBeTruthy();
    expect(mepGrid.gridOptions.scrolling.showScrollbar).toEqual('onHover');
    expect(mepGrid.gridOptions.scrolling.rowRenderingMode).toEqual('virtual');
    expect(mepGrid.gridOptions.scrolling.mode).toEqual('virtual');
    expect(mepGrid.gridOptions.paging.pageSize).toEqual(100);
    expect(mepGrid.gridOptions.onSelectionChanged).toBeDefined();
  });

  it('should call repaint in ngOnInit', () => {
    const stateservice = TestBed.inject(StateService);
    stateservice.contentViewType$ = of(ContentViewType.NAElectrical);

    const fixture = TestBed.createComponent(ItemListGridComponent);
    const component = fixture.componentInstance;

    component.itemListParts$ = of({} as any);

    component.mepGrid = <any>{
      dxGrid: {
        instance: {
          repaint: jasmine.createSpy('repaint'),
        },
      },
    };

    fixture.detectChanges();

    expect(component.mepGrid.dxGrid.instance.repaint).toHaveBeenCalled();
  });

  it('reloadGridData should call mepGrid\'s refresh', () => {
    const fixture = TestBed.createComponent(ItemListGridComponent);
    const component = fixture.componentInstance;

    component.mepGrid = <any>{
      dxGrid: {
        instance: {
          refresh: jasmine.createSpy('refresh'),
        },
      },
    };

    fixture.detectChanges();

    component.reloadGridData();

    expect(component.mepGrid.dxGrid.instance.refresh).toHaveBeenCalled();
  });

  it('onSelectionChanged should emit to selectedItems', () => {
    const stateservice = TestBed.inject(StateService);
    stateservice.contentViewType$ = of(ContentViewType.NAElectrical);

    const fixture = TestBed.createComponent(ItemListGridComponent);
    const component = fixture.componentInstance;

    component.itemListParts$ = of({} as any);

    const emitSpy = spyOn(component.selectedItems, 'emit');
    const testObj = {selectedRowsData: [{}]};

    fixture.detectChanges();

    component.gridOptions.onSelectionChanged(testObj);

    expect(emitSpy).toHaveBeenCalled();
  });

  it('should provide a storage key for saving grid state that is unique to the user and item list grid', () => {
    const stateservice = TestBed.inject(StateService);
    stateservice.contentViewType$ = of(ContentViewType.NAElectrical);
    stateservice.userId$ = of('user-id-1');

    const fixture = TestBed.createComponent(ItemListGridComponent);
    const component = fixture.componentInstance;

    fixture.detectChanges();

    expect(component.gridOptions.stateStoring.storageKey).toEqual('item-list-grid-user-state-user-id-1');
  });
});

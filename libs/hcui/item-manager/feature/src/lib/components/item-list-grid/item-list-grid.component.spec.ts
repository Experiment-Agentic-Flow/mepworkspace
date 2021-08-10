import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { MEPGridComponent, MEPTemplateDirective } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockComponent, MockDirective } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { ItemListGridComponent } from './item-list-grid.component';
import { ToastService } from '@hcworkspace/utils-common';
import { CustomItemFormModel, ItemManagerFacade } from '@hcworkspace/hcui/item-manager/data-access';
import { MEPToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';

describe('ItemListGridComponent', () => {
  let fixture;
  let component;
  let itemManagerFacadeStub;

  const stateServiceStub = {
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
      setClearForm(clearForm: boolean) {},
      updateCreateItemFormState(event) {},
      createCustomItem(customItem: CustomItemFormModel) {},
      loadManufacturersList(){},
      loadItemTypesList(){},
      loadMaterialsList(){},
      resetFolderState() { },
      editCustomItem() {},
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
        { provide: ToastService, useFactory: () => toastServiceStub },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ItemListGridComponent);
    component = fixture.componentInstance;
    component.mepGrid = <any>{
      dxGrid: {
        instance: {
          repaint: jasmine.createSpy('repaint'),
          refresh: jasmine.createSpy('refresh'),
          deselectAll: jasmine.createSpy('deselectAll')
        },
      },
    };
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should set specific configuration to the grid', () => {
      component.itemListParts$ = of({} as any);
  
      component.ngOnInit();
  
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      expect(mepGrid).toBeTruthy();
      expect(mepGrid.gridOptions.scrolling.showScrollbar).toEqual('onHover');
      expect(mepGrid.gridOptions.scrolling.rowRenderingMode).toEqual('virtual');
      expect(mepGrid.gridOptions.scrolling.mode).toEqual('virtual');
      expect(mepGrid.gridOptions.paging.pageSize).toEqual(100);
      expect(mepGrid.gridOptions.onSelectionChanged).toBeDefined();
    });

    it('should provide a storage key for saving grid state that is unique to the user and item list grid', () => {
      const stateservice = TestBed.inject(StateService);
      stateservice.userId$ = of('user-id-1');
  
      component.ngOnInit();
  
      expect(component.gridOptions.stateStoring.storageKey).toEqual('item-list-grid-user-state-user-id-1');
    });

    it('should call repaint in ngOnInit', () => {
      const stateservice = TestBed.inject(StateService);
      stateservice.userId$ = of('user-id-1');
      component.itemListParts$ = of({} as any);
  
      component.ngOnInit();
  
      expect(component.mepGrid.dxGrid.instance.repaint).toHaveBeenCalled();
    });
  
    describe('deselect row', () => {
      it('should deselect row when deselectRow is true', () => {
        const itemManagerFacadestub = TestBed.inject(ItemManagerFacade);
        const stateServiceStub = TestBed.inject(StateService);
        itemManagerFacadestub.partList$ = EMPTY;
        stateServiceStub.userId$ = EMPTY;
        component.deselectRow = of(true);
    
        component.ngOnInit();
    
        expect(component.mepGrid.dxGrid.instance.deselectAll).toHaveBeenCalled();
      });
  
      it('should not deselect row when deselectRow is false', () => {
        const itemManagerFacadestub = TestBed.inject(ItemManagerFacade);
        const stateServiceStub = TestBed.inject(StateService);
        itemManagerFacadestub.partList$ = EMPTY;
        stateServiceStub.userId$ = EMPTY;
        component.deselectRow = of(false);
    
        component.ngOnInit();
    
        expect(component.mepGrid.dxGrid.instance.deselectAll).not.toHaveBeenCalled();
      });
    });
  });

  it('should set alive to false when ngOnDestroy() is called', () => {
    component.ngOnDestroy();
    fixture.detectChanges();

    expect(component.isAlive).toBeFalsy();
  });

  it('reloadGridData should call mepGrid\'s refresh', () => {
    fixture.detectChanges();

    component.reloadGridData();

    expect(component.mepGrid.dxGrid.instance.refresh).toHaveBeenCalled();
  });

  it('onSelectionChanged should emit to selectedItems', () => {
    component.itemListParts$ = of({} as any);
    const emitSpy = spyOn(component.selectedItems, 'emit');
    const testObj = {selectedRowsData: [{}]};

    fixture.detectChanges();

    component.gridOptions.onSelectionChanged(testObj);

    expect(emitSpy).toHaveBeenCalled();
  });
});
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { MEPGridComponent, MEPTemplateDirective } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { EMPTY, Observable, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { ItemListGridComponent } from './item-list-grid.component';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { CustomItemFormModel, ItemManagerFacade } from '@hcworkspace/hcui/item-manager/data-access';
import { 
  MEPToolbarItem, 
  defaultCreateToolbarItem, 
  defaultDeleteToolbarItem, 
  defaultEditToolbarItem 
} from '@hcworkspace/shared/user-interface/mep-toolbar';

describe('ItemListGridComponent', () => {
  let fixture;
  let component;

  beforeEach(() => {
    const stateServiceStub = MockService(StateService, {
      userId$: EMPTY
    });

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
          mode: undefined,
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
        toolbarOptions: {
          visible: false,
          elementAttr: {},
        },
      },
    };

    const toastServiceStub: ToastService = <any>{
      createToast(): any {},
    };

    const itemManagerFacadeStub = <any>{
      childFolders$: of([]),
      currentFolderInfo$: of(),
      partList$: of([]),
      selectedItemId$: of(),
      selectedPartName$: of(),
      itemListLoaded$: of(false),
      itemListPartsLoaded$: of(false),
      loadFolder() {},
      saveFolder() {},
      editFolder() {},
      setSelectedItem() {},
      loadItemList() {},
      loadItemListParts() {},
      setHeader(header: string) {},
      setBreadcrumbs(breadcrumbs: string) {},
      setToolbarItems(toolbarItems: MEPToolbarItem[]) {},
      onOpen() {},
      setClearForm(clearForm: boolean) {},
      updateCreateItemFormState(event) {},
      createCustomItem(customItem: CustomItemFormModel) {},
      loadManufacturersList() {},
      loadItemTypesList() {},
      loadMaterialsList() {},
      resetFolderState() {},
      editCustomItem() {},
    };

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
      declarations: [ItemListGridComponent, MockComponent(MEPGridComponent), MockDirective(MEPTemplateDirective)],
      providers: [
        { provide: ItemManagerFacade, useFactory: () => itemManagerFacadeStub },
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
          deselectAll: jasmine.createSpy('deselectAll'),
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
      expect(mepGrid.gridOptions.toolbarOptions).toEqual(
        jasmine.objectContaining({
          visible: true,
          elementAttr: { id: 'itemListGridToolbar' },
          items: [
            {
              ...defaultDeleteToolbarItem,
              id: 'deleteItemList',
              disableItem$: component.menuItemDisabled$,
              itemClicked: jasmine.any(Function)
            },
            {
              ...defaultEditToolbarItem,
              id: 'editItemList',
              disableItem$: component.menuItemDisabled$,
              itemClicked: jasmine.any(Function)
            },
            {
              ...defaultCreateToolbarItem,
              id: 'createItemList',
              disableItem$: jasmine.any(Observable),
              text: component.translocoService.translate('itemManagerFeature.itemManager.createItem'),
              itemClicked: jasmine.any(Function)
            },
          ],
        })
      );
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

  it("reloadGridData should call mepGrid's refresh", () => {
    fixture.detectChanges();

    component.reloadGridData();

    expect(component.mepGrid.dxGrid.instance.refresh).toHaveBeenCalled();
  });

  it('onSelectionChanged should emit to selectedItems', () => {
    component.itemListParts$ = of({} as any);
    const emitSpy = spyOn(component.selectedItems, 'emit');
    const testObj = { selectedRowsData: [{}] };

    fixture.detectChanges();

    component.gridOptions.onSelectionChanged(testObj);

    expect(emitSpy).toHaveBeenCalled();
  });

  describe('toolbarOptions', () => {
    it('should call deleteItem when delete item is clicked', () => {
      const emitSpy = spyOn(component.selectedItems, 'emit');
      const testObj = { selectedRowsData: [{}] };

      fixture.detectChanges();

      component.gridOptions.onSelectionChanged(testObj);
      component.gridOptions.toolbarOptions.items[0].itemClicked(component.deleteItem.emit());

      expect(emitSpy).toHaveBeenCalled();
    });
    it('should call editItem when edit item is clicked', () => {
      const emitSpy = spyOn(component.selectedItems, 'emit');
      const testObj = { selectedRowsData: [{}] };

      fixture.detectChanges();

      component.gridOptions.onSelectionChanged(testObj);
      component.gridOptions.toolbarOptions.items[1].itemClicked(component.editItem.emit());

      expect(emitSpy).toHaveBeenCalled();
    });
    it('should call addItem when add item is clicked', () => {
      const emitSpy = spyOn(component.selectedItems, 'emit');
      const testObj = { selectedRowsData: [{}] };

      fixture.detectChanges();

      component.gridOptions.onSelectionChanged(testObj);
      component.gridOptions.toolbarOptions.items[2].itemClicked(component.addItem.emit());

      expect(emitSpy).toHaveBeenCalled();
    });
  });
});
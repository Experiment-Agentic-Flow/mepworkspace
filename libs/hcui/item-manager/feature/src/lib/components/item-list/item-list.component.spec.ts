import { waitForAsync, ComponentFixture, TestBed, fakeAsync, flush } from '@angular/core/testing';
import * as dialog from 'devextreme/ui/dialog';
import { ItemManagerListComponent } from './item-list.component';
import { of } from 'rxjs';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { AreaType, ItemManagerFacade, PartViewModel } from '@hcworkspace/hcui/item-manager/data-access';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from "@ngneat/transloco";
import {
  DxDataGridModule,
  DxColorBoxModule,
  DxSelectBoxModule,
  DxTextBoxModule,
  DxTooltipModule,
  DxDropDownBoxModule,
  DxTreeViewModule,
  DxPopupModule,
  DxListModule,
  DxFileUploaderModule
} from 'devextreme-angular';
import {  UiCommonTestDoublesModule } from "@hcworkspace/ui-common";
import { TranslocoLocaleModule } from "@ngneat/transloco-locale";
import { FormsModule } from "@angular/forms";
import { MepFeatureApi } from '@hcworkspace/shared/feature-flags/data-access';
import { ItemManagerObject } from '@hcworkspace/hcui/item-manager/data-access';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { CustomItemFormModel } from '@hcworkspace/hcui/item-manager/data-access';
import { CreateCustomItemComponent } from '../create-custom-item/create-custom-item.component';
import { MockComponent } from 'ng-mocks';
import { QuantityIs } from '@hcworkspace/data-models/estimate-models';
import { StateService } from '../../application-services/state.service';
import { FormBuilder } from '@angular/forms';
import { DecimalPipe } from '@angular/common';
import { NoItemsComponent } from '../no-items/no-items.component';
import { Directive, Input } from '@angular/core';
import { getTestScheduler } from '@nrwl/angular/testing';
import { MEPToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { SliderPanelComponent } from '@hcworkspace/shared/user-interface/mep-slider-panel';

const originalCustomDialog = dialog.custom;

describe('ItemManagerListComponent', () => {
  let component: ItemManagerListComponent;
  let fixture: ComponentFixture<ItemManagerListComponent>;
  let itemManagerFacadeStub;

  @Directive({ selector: '[mepBusy]' })
  class BusyStubDirective {
    @Input() mepBusy;
    @Input() mepBusySize;
    @Input() mepBusyPosition;
  }

  const activatedRouteMock = <any>{
    snapshot:{
      paramMap: {
        get() { }
      }
    }
  };

  const mockFolderInfo = <ItemManagerObject>{
    id: "mock",
    name: "Mock Folder",
    childFolders: [
      {
        id: "mockitem1",
        name: "Mock Item List 1",
        isItemList: true,
        sortOrder: 1
      },
    ],
    parentFolders: [
      {
        id: "mock",
        name: "Mock Folder",
        isItemList: false
      },
      {
        id: "mock parent",
        name: "Mock Parent",
        isItemList: false
      },
      {
        id: "mock root",
        name: "Mock Root",
        isItemList: false
      }
    ]
  };

  const regionServiceStub = <any> {
    region$: of('UK')
  }

  const translocoServiceStub: TranslocoService = <any>{
    translateObject() {
      return {};
    },
    translate(item) {
      return item;
    },
    getActiveLang() {
      return '';
    },
    config: {
      availableLangs: ['en-GB', 'en-US'],
      defaultLang: 'en-US',
      reRenderOnLangChange: false,
    },
    langChanges$: of(),
  };

  const appSettingsFacadeStub = <any>{
    companySettings$: of()
  };

  const itemManagerStateServiceStub = <any>{
    isSwissRegion$: of(),
    isEUContent$: of(),
    companyIndustry$: of()
  };

  beforeEach(waitForAsync(() => {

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
      deletePart() {},
    };

    (dialog as any).custom = originalCustomDialog;

    TestBed.configureTestingModule({
      imports: [UiCommonTestDoublesModule,
        FormsModule,
        DxDataGridModule,
        DxColorBoxModule,
        DxSelectBoxModule,
        DxFileUploaderModule,
        DxTextBoxModule,
        DxTooltipModule,
        DxDropDownBoxModule,
        DxPopupModule,
        DxListModule,
        DxTreeViewModule,
        TranslocoTestingModule,
        TranslocoLocaleModule.init(),
        RouterModule.forRoot([])
      ],
      declarations: [
        ItemManagerListComponent,
        MockComponent(CreateCustomItemComponent),
        MockComponent(SliderPanelComponent),
        NoItemsComponent,
        BusyStubDirective
      ],
      providers: [
        FormBuilder,
        DecimalPipe,

        { provide: ItemManagerFacade, useFactory: () => itemManagerFacadeStub },
        { provide: ApplicationSettingsFacade, useFactory: () => appSettingsFacadeStub },
        { provide: MepFeatureApi, useFactory: () => regionServiceStub},
        { provide: ActivatedRoute, useValue: activatedRouteMock },
        { provide: StateService, useValue: itemManagerStateServiceStub },
        { provide: TranslocoService, useValue: translocoServiceStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ItemManagerListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(ItemManagerListComponent);
    const component = fixture.componentInstance;

    expect(component).toBeTruthy();
  });

  describe('NgOnInit', () => {

    it('should initialize isDataLoaded to false', () => {
      const facadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
      facadeStub.itemListLoaded$ = of(false);
      facadeStub.itemListPartsLoaded$ = of(false);
      const fixture = TestBed.createComponent(ItemManagerListComponent);
      const component = fixture.componentInstance;

      component.isDataLoaded = true;
      fixture.detectChanges(); // ngOnInit

      expect(component.isDataLoaded).toEqual(false);
    });

    it('should call loadItemList and loadItemListParts', () => {
      const facadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
      facadeStub.itemListLoaded$ = of(false);
      facadeStub.itemListPartsLoaded$ = of(false);
      const listSpy = spyOn(facadeStub, 'loadItemList');
      const partsSpy = spyOn(facadeStub, 'loadItemListParts');
      const fixture = TestBed.createComponent(ItemManagerListComponent);

      fixture.detectChanges(); // ngOnInit

      expect(listSpy).toHaveBeenCalled();
      expect(partsSpy).toHaveBeenCalled();
    });

    it('should call populateNavItems and set boolean if data is loaded', fakeAsync(() => {
      const facadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
      facadeStub.itemListLoaded$ = of(true);
      facadeStub.itemListPartsLoaded$ = of(true);
      facadeStub.currentFolderInfo$ = of(<ItemManagerObject>{});
      facadeStub.partList$ = of([<PartViewModel>{ description: "abc123"}]);
      const fixture = TestBed.createComponent(ItemManagerListComponent);
      const component = fixture.componentInstance;
      const popSpy = spyOn(component, 'populateNavItems').and.callFake(()=>{});

      fixture.detectChanges(); // ngOnInit
      flush();

      expect(popSpy).toHaveBeenCalled();
      expect(component.isDataLoaded).toEqual(true);
    }));

    it('should NOT set isDataLoaded if item list data is not loaded', fakeAsync(() => {
      const facadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
      facadeStub.itemListLoaded$ = of(false);
      facadeStub.itemListPartsLoaded$ = of(true);
      facadeStub.currentFolderInfo$ = of(<ItemManagerObject>{});
      facadeStub.partList$ = of([<PartViewModel>{ description: "abc123"}]);
      const fixture = TestBed.createComponent(ItemManagerListComponent);
      const component = fixture.componentInstance;
      const popSpy = spyOn(component, 'populateNavItems').and.callFake(()=>{});

      fixture.detectChanges(); // ngOnInit
      flush();

      expect(popSpy).not.toHaveBeenCalled();
    }));

    it('should NOT set isDataLoaded if part list data is not loaded', fakeAsync(() => {
      const facadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
      facadeStub.itemListLoaded$ = of(true);
      facadeStub.itemListPartsLoaded$ = of(false);
      facadeStub.partList$ = of([<PartViewModel>{ description: "abc123"}]);
      const fixture = TestBed.createComponent(ItemManagerListComponent);
      const component = fixture.componentInstance;
      const popSpy = spyOn(component, 'populateNavItems').and.callFake(()=>{});

      fixture.detectChanges(); // ngOnInit
      flush();

      expect(popSpy).not.toHaveBeenCalled();
    }));

  });

  describe('Constructor', () => {

    it('should reset the current folder state', () => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
      const resetSpy = spyOn(itemManagerFacadeStub, 'resetFolderState');
      TestBed.createComponent(ItemManagerListComponent);

      expect(resetSpy).toHaveBeenCalled();
    });

    it('should set itemListParts$ with the item list parts', () => {
      const itemManagerFacadeStub: ItemManagerFacade = TestBed.inject(ItemManagerFacade);
      itemManagerFacadeStub.partList$ = of(<any>["part1", "part2", "part3"]);
      const fixture = TestBed.createComponent(ItemManagerListComponent);
      const component = fixture.componentInstance;

      component.itemListParts$.subscribe((emit) => {
        expect(emit).toEqual(<any>["part1", "part2", "part3"]);
      });
    });

    describe('Region, Industry, Visible Columns', () => {

      it('should set the industry and region', () => {
        const appSettingsFacadeStub: ApplicationSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
        appSettingsFacadeStub.companySettings$ = of(<any>{industry: "tourism", region: "mars"});
        const fixture = TestBed.createComponent(ItemManagerListComponent);
        const component = fixture.componentInstance;

        getTestScheduler().flush();
        fixture.detectChanges();

        expect(component.industry).toEqual("tourism");
        expect(component.region).toEqual("mars");
      });

    });

    it('should set the activeArea object setting the id to the id  passed from the activeRoute', () => {

      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
      const activatedRouteSub = <any>TestBed.inject(ActivatedRoute);
      activatedRouteSub.snapshot.paramMap.get =
      (param) => {
        if (param === 'listId') {
          return 'LIS_123456';
        }
        return '';
      }

      itemManagerFacadeStub.setSelectedArea = jasmine.createSpy('setSelectedArea');

      const fixture = TestBed.createComponent(ItemManagerListComponent);
      const component = fixture.componentInstance;

      expect(component.activeArea).toEqual({ id: 'LIS_123456', isItemList: true, type: AreaType.ItemLists})

    });

    it('should set the activeArea in state setting the id to the id  passed from the activeRoute', () => {

      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
      const activatedRouteSub = <any>TestBed.inject(ActivatedRoute);
      activatedRouteSub.snapshot.paramMap.get =
      (param) => {
        if (param === 'listId') {
          return 'LIS_123456';
        }
        return '';
      }

      itemManagerFacadeStub.setSelectedArea = jasmine.createSpy('setSelectedArea');

      TestBed.createComponent(ItemManagerListComponent);

      expect(itemManagerFacadeStub.setSelectedArea).toHaveBeenCalledWith({ id: 'LIS_123456', isItemList: true, type: AreaType.ItemLists});
    });

    it('currentFolderInfo$ should only emit once if the current folder info stays the same', fakeAsync(()  => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
      const mockFolderInfo1 = <any>{
        id: "mock",
        name: "Mock Folder",
        isItemList: false,
        parentFolders: [
          {
            id: "mock",
            name: "Mock Folder",
            isItemList: false
          }
        ],
        childFolders: [
          {
            id: "mockitem1",
            name: "Mock Item List 1",
            isItemList: true,
            sortOrder: 1
          }
        ]
      };

      itemManagerFacadeStub.currentFolderInfo$ = <any>of(mockFolderInfo1, mockFolderInfo1, mockFolderInfo1);
      const fixture = TestBed.createComponent(ItemManagerListComponent);
      const component = fixture.componentInstance;
      const emits = [];

      component.currentFolderInfo$.subscribe(e => emits.push(e));
      fixture.detectChanges();
      flush();
      expect(emits.length).toEqual(1);
    }));

    it('currentFolderInfo$ should emit if the current folder info in state has changed', fakeAsync(()  => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
      const mockFolderInfo1 = <any>{
        id: "mock",
        name: "Mock Folder",
        isItemList: false,
        parentFolders: [
          {
            id: "mock",
            name: "Mock Folder",
            isItemList: false
          }
        ],
        childFolders: [
          {
            id: "mockitem1",
            name: "Mock Item List 1",
            isItemList: true,
            sortOrder: 1
          }
        ]
      };

      const mockFolderInfo2 = <any>{
        id: "mock",
        name: "Mock Folder",
        isItemList: false,
        parentFolders: [
          {
            id: "mock1",
            name: "Mock Folder",
            isItemList: false
          }
        ],
        childFolders: [
          {
            id: "mockitem1",
            name: "Mock Item List 1",
            isItemList: true,
            sortOrder: 1
          }
        ]
      };

      const mockFolderInfo3 = <any>{
        id: "mock",
        name: "Mock Folder",
        isItemList: false,
        parentFolders: [
          {
            id: "mock2",
            name: "Mock Folder",
            isItemList: false
          }
        ],
        childFolders: [
          {
            id: "mockitem1",
            name: "Mock Item List 1",
            isItemList: true,
            sortOrder: 1
          }
        ]
      };

      itemManagerFacadeStub.currentFolderInfo$ = <any>of(mockFolderInfo1, mockFolderInfo2, mockFolderInfo3);
      const fixture = TestBed.createComponent(ItemManagerListComponent);
      const component = fixture.componentInstance;
      const emits = [];

      component.currentFolderInfo$.subscribe(e => emits.push(e));
      fixture.detectChanges();
      flush();
      expect(emits.length).toEqual(3);
    }));

    it('should set the value emitted from selectedItemId$ to selectedItemId', () => {
      const itemManagerFacadeStub: ItemManagerFacade = TestBed.inject(ItemManagerFacade);
      itemManagerFacadeStub.selectedItemId$ = of('123');
      const fixture = TestBed.createComponent(ItemManagerListComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      expect(component.selectedPartId).toEqual('123');
    });

    it('should set the value emitted from selectedPartName$ to selectedPartName', () => {
      const itemManagerFacadeStub: ItemManagerFacade = TestBed.inject(ItemManagerFacade);
      itemManagerFacadeStub.selectedPartName$ = of('Part 1');
      const fixture = TestBed.createComponent(ItemManagerListComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      expect(component.selectedPartName).toEqual('Part 1');
    });
  });

  describe('populateNavItems', () => {

    it('should call itemManagerFacade.setHeader passing in the name ', fakeAsync(() => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);

      itemManagerFacadeStub.setHeader = jasmine.createSpy('setHeader');

      const fixture = TestBed.createComponent(ItemManagerListComponent);
      const component = fixture.componentInstance;

      mockFolderInfo.isItemList = true;

      fixture.detectChanges();
      flush();
      component.populateNavItems(mockFolderInfo);

      expect(itemManagerFacadeStub.setHeader).toHaveBeenCalledWith('Mock Folder');

    }));

    it('should call itemManagerFacade.setBreadcrumbs passing in the breadcrumb array ', fakeAsync(() => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);

      itemManagerFacadeStub.setBreadcrumbs = jasmine.createSpy('setBreadcrumbs');

      const fixture = TestBed.createComponent(ItemManagerListComponent);
      const component = fixture.componentInstance;

      mockFolderInfo.isItemList = true;
      component.activeArea = { id: 'mockitem1', isItemList: true, type: AreaType.ItemLists}
      fixture.detectChanges();
      flush();
      component.populateNavItems(mockFolderInfo);

      expect(itemManagerFacadeStub.setBreadcrumbs).toHaveBeenCalledWith([
        { name: 'Mock Root', path: '/mycontent/' },
        { name: 'Mock Parent', path: '/mycontent/mock parent' },
        { name: 'Mock Folder', path: '/mycontent/mock' },
        { name: 'Mock Item List 1', path: '' }
      ]);
    }));
  });

  describe('clearSelectedItem', () => {
    it('should set selectedItem and selectedItemId to undefined', () => {
      const fixture = TestBed.createComponent(ItemManagerListComponent);
      const component = fixture.componentInstance;
      const facadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
      spyOn(facadeStub, 'setSelectedItem');
      spyOn(component.menuItemDisabled$, 'next');
      spyOn(component.deselectRow$, 'next');
      component.selectedItem = <any>{};
      component.selectedItemId = <any>{};

      component.clearSelectedItem(true);

      expect(component.selectedItem).toBeUndefined();
      expect(component.selectedItemId).toBeUndefined();
    });

    it('should deselect rows in the grid', () => {
      const fixture = TestBed.createComponent(ItemManagerListComponent);
      const component = fixture.componentInstance;
      const facadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
      spyOn(facadeStub, 'setSelectedItem');
      spyOn(component.menuItemDisabled$, 'next');
      spyOn(component.deselectRow$, 'next');

      component.clearSelectedItem(true);

      expect(component.deselectRow$.next).toHaveBeenCalledWith(true);
    });

    it('should call itemManagerFacade.setSelectedItem()', () => {
      const facadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
      spyOn(facadeStub, 'setSelectedItem');
      spyOn(component.menuItemDisabled$, 'next');
      spyOn(component.deselectRow$, 'next');

      component.clearSelectedItem(true);

      expect(facadeStub.setSelectedItem).toHaveBeenCalledWith(undefined);
    });

    it('should disable toolbar items', () => {
      const facadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
      spyOn(facadeStub, 'setSelectedItem');
      spyOn(component.menuItemDisabled$, 'next');
      spyOn(component.deselectRow$, 'next');

      component.clearSelectedItem(true);

      expect(component.menuItemDisabled$.next).toHaveBeenCalledWith(true);
    });

    it('should do nothing if called from another component', () => {
      const facadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
      spyOn(facadeStub, 'setSelectedItem');
      spyOn(component.menuItemDisabled$, 'next');
      spyOn(component.deselectRow$, 'next');
      component.selectedItem = <any>{};
      component.selectedItemId = <any>{};

      component.clearSelectedItem();

      expect(facadeStub.setSelectedItem).not.toHaveBeenCalled();
      expect(component.deselectRow$.next).not.toHaveBeenCalled();
      expect(component.menuItemDisabled$.next).not.toHaveBeenCalled();
      expect(component.selectedItem).toEqual(<any>{});
      expect(component.selectedItemId).toEqual(<any>{});
    });
  });

  describe('importFiles', () => {
    it('should throw not implemented error', () => {
      const fixture = TestBed.createComponent(ItemManagerListComponent);
      const component = fixture.componentInstance;

      expect(component.importFiles).toThrowError("Method not implemented.")

    });
  });

  describe('calculateQuantityIsValue', () => {
    it('should return length based if quantity is greater than 0', () => {
      const fixture = TestBed.createComponent(ItemManagerListComponent);
      const component = fixture.componentInstance;
      const returnedString = component.calculateQuantityIsValue({
        quantityIs: QuantityIs.LengthBased
      });
      expect(returnedString).toEqual('createCustomItem.length-based');
    });

    it('should return Count based if quantity is less than 1', () => {
      const fixture = TestBed.createComponent(ItemManagerListComponent);
      const component = fixture.componentInstance;
      const returnedString = component.calculateQuantityIsValue({
        quantityIs: QuantityIs.CountBased
      });
      expect(returnedString).toEqual('createCustomItem.count-based');
    });

    it('should return empty string as default behavior', () => {
      const fixture = TestBed.createComponent(ItemManagerListComponent);
      const component = fixture.componentInstance;
      const returnedString = component.calculateQuantityIsValue({quantityIs: 'asdf'});
      expect(returnedString).toEqual('');
    });

  });

  describe('onCreateCustomItem', () => {
    it('should set parentId to activeAreaId, call createCustomItem, closePanel, and clearSelectedItem', () => {
      const fixture = TestBed.createComponent(ItemManagerListComponent);
      const component = fixture.componentInstance;
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
      const createSpy = spyOn(itemManagerFacadeStub, 'createCustomItem');
      const closePanelSpy = spyOn(component, 'closePanel');
      const clearItemSpy = spyOn(component, 'clearSelectedItem');

      component.activeArea = <any>{ id: 'active area id' };
      const expected = <CustomItemFormModel>{
        parentId: 'active area id',
        description: '',
        price: null,
        pricePer: '1',
        labor: null,
        sizeOne: '',
        sizeTwo: '',
        sizeThree: '',
        sizes: [],
        material: null,
        itemType: null,
        manufacturer: null,
        quantityIs: QuantityIs.CountBased
      };

      component.onCreateCustomItem(expected);

      expect(createSpy).toHaveBeenCalledWith(expected);
      expect(closePanelSpy).toHaveBeenCalled();
      expect(clearItemSpy).toHaveBeenCalledWith(true);
    });
  });

  describe('onRowSelection', () => {
    it('should set properties based on passed-in value', () => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
      const fixture = TestBed.createComponent(ItemManagerListComponent);
      const component = fixture.componentInstance;
      component.selectedItem = undefined;
      component.selectedItemId = undefined;

      const disableSpy = spyOn(component.menuItemDisabled$, 'next');
      const setSpy = spyOn(itemManagerFacadeStub, "setSelectedItem");
      const testObj = {id: "test"} as CustomItemFormModel;

      component.onRowSelection(testObj);

      expect(setSpy).toHaveBeenCalledWith(testObj.id);
      expect(disableSpy).toHaveBeenCalledWith(false);
      expect(component.selectedItem).toBe(testObj);
      expect(component.selectedItemId).toBe(testObj.id);
    });
  });

  describe('onEditCustomItem', () => {
    it('should set parentId to activeAreaId, id to selctedItemId, call editCustomItem, closePanel, and clearSelectedItem', () => {
      const fixture = TestBed.createComponent(ItemManagerListComponent);
      const component = fixture.componentInstance;
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
      const editCustomItemSpy = spyOn(itemManagerFacadeStub, 'editCustomItem');
      const closePanelSpy = spyOn(component, 'closePanel');
      const clearItemSpy = spyOn(component, 'clearSelectedItem');

      component.activeArea = <any>{ id: "active area id" };
      component.selectedItemId = "item selected to be edited"

      const customItem = <CustomItemFormModel>{
        parentId: "",
        id: "",
        description: '',
        price: null,
        pricePer: '1',
        labor: null,
        sizeOne: '',
        sizeTwo: '',
        sizeThree: '',
        sizes: [],
        material: null,
        itemType: null,
        manufacturer: null,
        quantityIs: QuantityIs.CountBased
      };

      const expectedCustomItem = <CustomItemFormModel>{
        ...customItem,
        parentId: "active area id",
        id: "item selected to be edited",
      };

      component.onEditCustomItem(customItem);

      expect(editCustomItemSpy).toHaveBeenCalledWith(expectedCustomItem);
      expect(closePanelSpy).toHaveBeenCalled();
      expect(clearItemSpy).toHaveBeenCalledWith(true);
    });

  });

  describe('addItem()', () => {
    it('should open the side panel and set edit mode to false', () => {
      const fixture = TestBed.createComponent(ItemManagerListComponent);
      const component = fixture.componentInstance;
      component.isSliderOpen = false;
      component.inEditMode = true;

      component.addItem();

      expect(component.isSliderOpen).toBe(true);
      expect(component.inEditMode).toBe(false);
    });
  });

  describe('editItem()', () => {
    it('should open the side panel and set edit mode to true', () => {
      const fixture = TestBed.createComponent(ItemManagerListComponent);
      const component = fixture.componentInstance;
      component.isSliderOpen = false;
      component.inEditMode = false;

      component.editItem();

      expect(component.isSliderOpen).toBe(true);
      expect(component.inEditMode).toBe(true);
    });
  });

  describe('deleteItem', () => {
    it('should display confirmation before deleting', () => {
      const fixture = TestBed.createComponent(ItemManagerListComponent);
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
      spyOn(itemManagerFacadeStub, 'deletePart');
      const component = fixture.componentInstance;
      component.selectedPartId = '1234';
      const confirmSpy = ((dialog as any).custom = jasmine.createSpy('custom').and.callFake(() => {
        return { show: () => Promise.resolve(true) };
      }));

      component.deleteItem();

      expect(confirmSpy).toHaveBeenCalled();
    });
  });

  describe('closePanel', () => {
    it('should set values to false to close slider panel', () => {
      const fixture = TestBed.createComponent(ItemManagerListComponent);
      const component = fixture.componentInstance;
      component.isSliderOpen = true;
      component.inEditMode = true;

      component.closePanel();

      expect(component.isSliderOpen).toBe(false);
      expect(component.inEditMode).toBe(false);
    });
  });

  describe('onUpdateCreateItemFormState', () => {
    it('should call itemManagerFacade.updateCreateItemFormState passing in the formState', () => {
      const fixture = TestBed.createComponent(ItemManagerListComponent);
      const component = fixture.componentInstance;
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
      component.activeArea.id = "selectedItemListId";

      const spy = spyOn(itemManagerFacadeStub, 'updateCreateItemFormState');

      const expected = 'customItemFormValue';

      component.onUpdateCreateItemFormState(expected);

      expect(spy).toHaveBeenCalledWith(expected, component.activeArea.id);
    });
  });

  describe('onCancelEditClicked', () => {
    it('should close the create/edit panel if an item is selected ', () => {
      const fixture = TestBed.createComponent(ItemManagerListComponent);
      const component = fixture.componentInstance;
      const closePanelspy = spyOn(component, 'closePanel');
      component.selectedItemId = "12346111"
      component.onCancelEditClicked();
      expect(closePanelspy).toHaveBeenCalledWith();
    });

    it('should not close the create/edit panel if no item is selected ', () => {
      const fixture = TestBed.createComponent(ItemManagerListComponent);
      const component = fixture.componentInstance;
      const closePanelspy = spyOn(component, 'closePanel');
      component.selectedItemId = ""
      component.onCancelEditClicked();
      expect(closePanelspy).not.toHaveBeenCalledWith();
    });
  });

  describe('ngOnDestroy', () => {

    it('should reset the current folder state', () => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
      const resetSpy = spyOn(itemManagerFacadeStub, 'resetFolderState');
      const fixture = TestBed.createComponent(ItemManagerListComponent);
      const component = fixture.componentInstance;

      component.ngOnDestroy();

      expect(resetSpy).toHaveBeenCalled();
    });

    it('should set alive to false', () => {
      const fixture = TestBed.createComponent(ItemManagerListComponent);
      const component = fixture.componentInstance;
      component.alive = true;

      component.ngOnDestroy();

      expect(component.alive).toEqual(false);
    });

  });

  describe('setToolbarItems', () => {
    it('should call translate for create, edit, delete', () => {
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate');

      component.setToolbarItems();

      expect(translateSpy).toHaveBeenCalledWith('itemManager.delete');
      expect(translateSpy).toHaveBeenCalledWith('itemManager.edit');
      expect(translateSpy).toHaveBeenCalledWith('itemManager.createItem');
    });

    it('should set 3 items on component.toolbarItems', () => {
      component.setToolbarItems();

      expect(component.toolbarItems.length).toEqual(3);
    });

    it('should set disableItem$ to the correct behaviour subject', () => {
      component.setToolbarItems();

      expect(component.toolbarItems[0].disableItem$).toEqual(component.menuItemDisabled$);
      expect(component.toolbarItems[1].disableItem$).toEqual(component.menuItemDisabled$);
      component.toolbarItems[2].disableItem$.subscribe(value => {
        expect(value).toBe(false);
      });
    });
  });

});

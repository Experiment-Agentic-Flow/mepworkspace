import { async, ComponentFixture, TestBed, fakeAsync, tick, flush } from '@angular/core/testing';
import * as dialog from 'devextreme/ui/dialog';
import { ItemManagerListComponent } from './item-list.component';
import { of } from 'rxjs';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { AreaType, ItemManagerFacade, Origin, PartViewModel } from '@hcworkspace/hcui/item-manager/data-access';
import { TranslocoTestingModule } from "@ngneat/transloco";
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
import { SliderPanelComponent, UiCommonTestDoublesModule } from "@hcworkspace/ui-common";
import { TranslocoLocaleModule } from "@ngneat/transloco-locale";
import { FormsModule } from "@angular/forms";
import { MepFeatureApi } from '@hcworkspace/mepfeature';
import { ItemManagerObject } from '@hcworkspace/hcui/item-manager/data-access';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { CustomItemFormModel } from '@hcworkspace/hcui/item-manager/data-access';
import { CreateCustomItemComponent } from '../create-custom-item/create-custom-item.component';
import { MockComponent } from 'ng-mocks';
import { DiscriminatorIndustry, QuantityIs } from '@hcworkspace/data-models/estimate-models';
import { ItemManagerStateService } from '../../application-services/item-manager-state.service';
import { FormBuilder } from '@angular/forms';
import { DecimalPipe } from '@angular/common';
import { NoItemsComponent } from '../no-items/no-items.component';
import { Component, Directive, Input } from '@angular/core';
import { FilterGroupingEditToolbarComponent } from '../filter-grouping-edit-toolbar/filter-grouping-edit-toolbar.component';
import { getTestScheduler } from '@nrwl/angular/testing';
import { By } from '@angular/platform-browser';
import { FeatureToggleModule } from 'ngx-feature-toggle';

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



  const appSettingsFacadeStub = <any>{
    companySettings$: of()
  };

  const itemManagerStateServiceStub = <any>{
    isSwissRegion$: of(),
    isEUContent$: of(),
    companyIndustry$: of(),
    featureFlagData$: of(<any>{ TruEst_EditItem: true })
  };

  beforeEach(async(() => {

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
        RouterModule.forRoot([]),
        FeatureToggleModule
      ],
      declarations: [
        ItemManagerListComponent,
        MockComponent(CreateCustomItemComponent),
        MockComponent(SliderPanelComponent),
        NoItemsComponent,
        BusyStubDirective,
        MockComponent(FilterGroupingEditToolbarComponent)
      ],
      providers: [
        FormBuilder,
        DecimalPipe,
        { provide: ItemManagerFacade, useFactory: () => itemManagerFacadeStub },
        { provide: ApplicationSettingsFacade, useFactory: () => appSettingsFacadeStub },
        { provide: MepFeatureApi, useFactory: () => regionServiceStub},
        { provide: ActivatedRoute, useValue: activatedRouteMock },
        { provide: ItemManagerStateService, useValue: itemManagerStateServiceStub }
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

    it('should set sidePanelOpen to true if createCustomItemModalState$ returns true', () => {
      const itemManagerFacadeStub: ItemManagerFacade = TestBed.inject(ItemManagerFacade);
      itemManagerFacadeStub.createCustomItemModalState$ = of(true);
      const fixture = TestBed.createComponent(ItemManagerListComponent);
      const component = fixture.componentInstance;
    
      expect(component.sidePanelOpen).toEqual(true);
    });

    it('should set sidePanelOpen to false if createCustomItemModalState$ returns false', () => {
      const itemManagerFacadeStub: ItemManagerFacade = TestBed.inject(ItemManagerFacade);
      itemManagerFacadeStub.createCustomItemModalState$ = of(false);
      const fixture = TestBed.createComponent(ItemManagerListComponent);
      const component = fixture.componentInstance;
    
      expect(component.sidePanelOpen).toEqual(false);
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

      it('isMaterialVisible should be true', () => {
        const appSettingsFacadeStub: ApplicationSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
        appSettingsFacadeStub.companySettings$ = of(<any>{industry: DiscriminatorIndustry.Mechanical, region: "US"});
        const fixture = TestBed.createComponent(ItemManagerListComponent);
        const component = fixture.componentInstance;

        getTestScheduler().flush();
        fixture.detectChanges();

        expect(component.isMaterialVisible).toEqual(true);
      });

      it('isMaterialVisible should be false', () => {
        const appSettingsFacadeStub: ApplicationSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
        appSettingsFacadeStub.companySettings$ = of(<any>{industry: DiscriminatorIndustry.Mechanical, region: "CH"});
        const fixture = TestBed.createComponent(ItemManagerListComponent);
        const component = fixture.componentInstance;

        getTestScheduler().flush();
        fixture.detectChanges();

        expect(component.isMaterialVisible).toEqual(false);
      });

      it('isItemTypeVisible should be true', () => {
        const appSettingsFacadeStub = <any>TestBed.inject(ApplicationSettingsFacade);
        appSettingsFacadeStub.companySettings$ = of({region: "US"});
        const fixture = TestBed.createComponent(ItemManagerListComponent);
        const component = fixture.componentInstance;

        getTestScheduler().flush();
        fixture.detectChanges();

        expect(component.isItemTypeVisible).toEqual(true);
      });

      it('isItemTypeVisible should be false', () => {
        const appSettingsFacadeStub = <any>TestBed.inject(ApplicationSettingsFacade);
        appSettingsFacadeStub.companySettings$ = of({region: "CH"});
        const fixture = TestBed.createComponent(ItemManagerListComponent);
        const component = fixture.componentInstance;

        getTestScheduler().flush();
        fixture.detectChanges();

        expect(component.isItemTypeVisible).toEqual(false);
      });

      it('isSizeVisible should be true', () => {
        const appSettingsFacadeStub = <any>TestBed.inject(ApplicationSettingsFacade);
        appSettingsFacadeStub.companySettings$ = of({region: "UK"});
        const fixture = TestBed.createComponent(ItemManagerListComponent);
        const component = fixture.componentInstance;

        getTestScheduler().flush();
        fixture.detectChanges();

        expect(component.isSizeVisible).toEqual(true);
      });

      it('isSizeVisible should be false', () => {
        const appSettingsFacadeStub = <any>TestBed.inject(ApplicationSettingsFacade);
        appSettingsFacadeStub.companySettings$ = of({region: "CH"});
        const fixture = TestBed.createComponent(ItemManagerListComponent);
        const component = fixture.componentInstance;

        getTestScheduler().flush();
        fixture.detectChanges();

        expect(component.isSizeVisible).toEqual(false);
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

  describe('onGridReady()', () => {
    it('should set isGridRendered to true if currently false', ()=> {
      const fixture = TestBed.createComponent(ItemManagerListComponent);
      const component = fixture.componentInstance;
      component.isGridRendered = false;

      component.onGridReady({});

      expect(component.isGridRendered).toEqual(true);
    });

    it('should leave isGridRendered as true if currently true', ()=> {
      const fixture = TestBed.createComponent(ItemManagerListComponent);
      const component = fixture.componentInstance;
      component.isGridRendered = true;

      component.onGridReady({});

      expect(component.isGridRendered).toEqual(true);
    });

    it('should set the grids selected row to the selectedItemId if one is set and row isnt selected', ()=> {
      const fixture = TestBed.createComponent(ItemManagerListComponent);
      const component = fixture.componentInstance;
      component.selectedItemId = "154613013"
      component.itemListGrid = <any>{
        instance: {
          isRowSelected(){},
          selectRows(){}
        }
      }

      spyOn(component.itemListGrid.instance,"isRowSelected").and.returnValue(false);
      const selectedRowSpy = spyOn(component.itemListGrid.instance,"selectRows");

      component.onGridReady({});

      expect(selectedRowSpy).toHaveBeenCalledWith(["154613013"],false);
    });

    it('should not select a row on the grid if selectedItemId is falsy', ()=> {
      const fixture = TestBed.createComponent(ItemManagerListComponent);
      const component = fixture.componentInstance;
      component.itemListGrid = <any>{
        instance: {
          isRowSelected(){},
          selectRows(){}
        }
      }

      const selectedRowSpy = spyOn(component.itemListGrid.instance,"selectRows");
      spyOn(component.itemListGrid.instance,"isRowSelected").and.returnValue(false);
      component.selectedItemId = ""
      
      component.onGridReady({});

      expect(selectedRowSpy).not.toHaveBeenCalled();
    });

    it('should not set the grids selected row to the selectedItemId if one is set and the row is already selected', ()=> {
      const fixture = TestBed.createComponent(ItemManagerListComponent);
      const component = fixture.componentInstance;
      component.itemListGrid = <any>{
        instance: {
          isRowSelected(){},
          selectRows(){}
        }
      }

      const selectedRowSpy = spyOn(component.itemListGrid.instance,"selectRows");
      spyOn(component.itemListGrid.instance,"isRowSelected").and.returnValue(true);
      component.selectedItemId = "411544514"
      
      component.onGridReady({});

      expect(selectedRowSpy).not.toHaveBeenCalled();
    });
  });

  describe('updateRowSelection()', () => {

    it('should return immediately if rowIndex is undefined', () => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
      const fixture = TestBed.createComponent(ItemManagerListComponent);
      const component = fixture.componentInstance;
      const fakeEvent = { columnIndex: 0, data: {}, rowIndex: undefined, event: { stopImmediatePropagation: jasmine.createSpy('stopImmediatePropagation') } };
      const dataGridStub = {
        instance: {
          isRowSelected: jasmine.createSpy('isRowSelected').and.returnValue(false),
          deselectRows: jasmine.createSpy('deselectRows'),
          selectRowsByIndexes: jasmine.createSpy('selectRowsByIndexes'),
        }
      };
      component.itemListGrid = <any>dataGridStub;

      component.updateRowSelection(fakeEvent);

      expect(component.itemListGrid.instance.isRowSelected).not.toHaveBeenCalled();
      expect(component.itemListGrid.instance.deselectRows).not.toHaveBeenCalled();
      expect(component.itemListGrid.instance.selectRowsByIndexes).not.toHaveBeenCalled();
    });

    it('should do nothing if columnIndex is 1', () => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
      const fixture = TestBed.createComponent(ItemManagerListComponent);
      const component = fixture.componentInstance;
      const fakeEvent = { columnIndex: 1, data: {}, rowIndex: -1, event: { stopImmediatePropagation: jasmine.createSpy('stopImmediatePropagation') } };
      const dataGridStub = {
        instance: {
          isRowSelected: jasmine.createSpy('isRowSelected').and.returnValue(false),
          deselectRows: jasmine.createSpy('deselectRows'),
          selectRowsByIndexes: jasmine.createSpy('selectRowsByIndexes'),
        }
      };
      component.itemListGrid = <any>dataGridStub;

      component.updateRowSelection(fakeEvent);

      expect(component.itemListGrid.instance.isRowSelected).not.toHaveBeenCalled();
      expect(component.itemListGrid.instance.deselectRows).not.toHaveBeenCalled();
      expect(component.itemListGrid.instance.selectRowsByIndexes).not.toHaveBeenCalled();
    });

    it('should stop event propagation', () => {
      const fixture = TestBed.createComponent(ItemManagerListComponent);
      const component = fixture.componentInstance;
      const fakeEvent = { columnIndex: 1, data: {}, rowIndex: -1, event: { stopImmediatePropagation: jasmine.createSpy('stopImmediatePropagation') } };
      const dataGridStub = {
        instance: {
          isRowSelected: jasmine.createSpy('isRowSelected').and.returnValue(false),
          deselectRows: jasmine.createSpy('deselectRows'),
          selectRowsByIndexes: jasmine.createSpy('selectRowsByIndexes'),
        }
      };
      component.itemListGrid = <any>dataGridStub;

      component.updateRowSelection(fakeEvent);

      expect(fakeEvent.event.stopImmediatePropagation).toHaveBeenCalled();
    });

    it('should call selectRowsByIndexes()', () => {
      const fixture = TestBed.createComponent(ItemManagerListComponent);
      const component = fixture.componentInstance;
      const fakeEvent = { columnIndex: 0, data: {id: "1234644"}, rowIndex: 2, event: { stopImmediatePropagation: jasmine.createSpy('stopImmediatePropagation') } };
      const dataGridStub = {
        instance: {
          getSelectedRowsData: jasmine.createSpy('getSelectedRowsData').and.returnValue(fakeEvent.data),
          isRowSelected: jasmine.createSpy('isRowSelected').and.returnValue(false),
          deselectRows: jasmine.createSpy('deselectRows'),
          selectRowsByIndexes: jasmine.createSpy('selectRowsByIndexes'),
        }
      };
      component.itemListGrid = <any>dataGridStub;

      component.updateRowSelection(fakeEvent);

      expect(component.itemListGrid.instance.isRowSelected).toHaveBeenCalledWith("1234644");
      expect(component.itemListGrid.instance.selectRowsByIndexes).toHaveBeenCalledWith([fakeEvent.rowIndex]);
    });

    it('should set selectedItemId to the item id and call itemManagerFacade.setSelectedItem with the item id', () => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
      const setSpy = spyOn(itemManagerFacadeStub, "setSelectedItem");
      const fixture = TestBed.createComponent(ItemManagerListComponent);
      const component = fixture.componentInstance;
      const fakeEvent = { columnIndex: 0, data: [{id: "3"}], rowIndex: -1, event: { stopImmediatePropagation: jasmine.createSpy('stopImmediatePropagation') } };
      const dataGridStub = {
        instance: {
          getSelectedRowsData: jasmine.createSpy('getSelectedRowsData').and.returnValue(fakeEvent.data),
          isRowSelected: jasmine.createSpy('isRowSelected').and.returnValue(false),
          deselectRows: jasmine.createSpy('deselectRows'),
          selectRowsByIndexes: jasmine.createSpy('selectRowsByIndexes'),
        }
      };
      component.itemListGrid = <any>dataGridStub;

      component.updateRowSelection(fakeEvent);

      expect(setSpy).toHaveBeenCalledWith(fakeEvent.data[0].id);
      expect(component.selectedItemId).toEqual(fakeEvent.data[0].id);
    });

    it('should set selectedItemId to undefined and should call deselectRows()', fakeAsync(() => {
      const fixture = TestBed.createComponent(ItemManagerListComponent);
      const component = fixture.componentInstance;
      const fakeEvent = { columnIndex: 0, data: {id:""}, rowIndex: -1, event: { stopImmediatePropagation: jasmine.createSpy('stopImmediatePropagation') } };
      const dataGridStub = {
        instance: {
          isRowSelected: jasmine.createSpy('isRowSelected').and.returnValue(true),
          deselectRows: jasmine.createSpy('deselectRows'),
          selectRowsByIndexes: jasmine.createSpy('selectRowsByIndexes'),
        }
      };
      component.itemListGrid = <any>dataGridStub;

      component.updateRowSelection(fakeEvent);
      flush();

      expect(component.itemListGrid.instance.isRowSelected).toHaveBeenCalledWith(fakeEvent.data.id);
      expect(component.itemListGrid.instance.deselectRows).toHaveBeenCalledWith(fakeEvent.data.id);
      expect(component.selectedItemId).toEqual(undefined)
      expect(fakeEvent.event.stopImmediatePropagation).toHaveBeenCalled();
    }));

    it('should call itemManagerFacade.setSelectedItem with undefined to clear it', fakeAsync(() => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
      const setSpy = spyOn(itemManagerFacadeStub, "setSelectedItem");
      const fixture = TestBed.createComponent(ItemManagerListComponent);
      const component = fixture.componentInstance;
      const fakeEvent = { columnIndex: 0, data: [{id: 3}], rowIndex: -1, event: { stopImmediatePropagation: jasmine.createSpy('stopImmediatePropagation') } };
      const dataGridStub = {
        instance: {
          isRowSelected: jasmine.createSpy('isRowSelected').and.returnValue(true),
          deselectRows: jasmine.createSpy('deselectRows'),
          selectRowsByIndexes: jasmine.createSpy('selectRowsByIndexes'),
        }
      };
      component.itemListGrid = <any>dataGridStub;

      component.updateRowSelection(fakeEvent);
      flush();

      expect(setSpy).toHaveBeenCalledWith(undefined);
    }));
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

  describe('editItem', () => {
    it('should throw not implemented error', () => {
      const fixture = TestBed.createComponent(ItemManagerListComponent);
      const component = fixture.componentInstance;

      expect(component.editItem).toThrowError("Method not implemented.")

    });
  });

  describe('deleteItem', () => {
    it('should display confirmation before deleting', () => {
      const fixture = TestBed.createComponent(ItemManagerListComponent);
      const component = fixture.componentInstance;
      component.selectedPartId = '1234';

      const confirmSpy = spyOn(dialog, 'custom').and.callThrough();
      component.deleteItem();
      expect(confirmSpy).toHaveBeenCalled();
    });
  });

  describe('clearSelectedItem', () => {
    it('should throw not implemented error', () => {
      const fixture = TestBed.createComponent(ItemManagerListComponent);
      const component = fixture.componentInstance;

      expect(component.clearSelectedItem).toThrowError("Method not implemented.")

    });
  });

  describe('addItem', () => {
    it('should throw not implemented error', () => {
      const fixture = TestBed.createComponent(ItemManagerListComponent);
      const component = fixture.componentInstance;

      expect(component.addItem).toThrowError("Method not implemented.")

    });
  });

  describe('calculateQuantityIsValue', () => {
    it('should return length based if quantity is greater than 0', () => {

      const fixture = TestBed.createComponent(ItemManagerListComponent);
      const component = fixture.componentInstance;
      const returnedString = component.calculateQuantityIsValue({
        quantityIs: QuantityIs.LengthBased
      })
      expect(returnedString).toEqual('en.createCustomItem.length-based');
    });

    it('should return Count based if quantity is less than 1', () => {

      const fixture = TestBed.createComponent(ItemManagerListComponent);
      const component = fixture.componentInstance;
      const returnedString = component.calculateQuantityIsValue({
        quantityIs: QuantityIs.CountBased
      })
      expect(returnedString).toEqual('en.createCustomItem.count-based');
    });
  });

  describe('onCreateCustomItem', () => {
    it('should call itemManagerFacade.createCustomItem passing in the custom item ', () => {
      const fixture = TestBed.createComponent(ItemManagerListComponent);
      const component = fixture.componentInstance;
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);

      const spy = spyOn(itemManagerFacadeStub, 'createCustomItem');

      const expected = <CustomItemFormModel>{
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

      expect(spy).toHaveBeenCalledWith(expected);
    });
  });

  describe('onEditCustomItem', () => {
    it('should set the parentId to the activeArea id, id to the selctedItemId and call editCustomItem on the facade and close the panel', () => {
      const fixture = TestBed.createComponent(ItemManagerListComponent);
      const component = fixture.componentInstance;
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
      const editCustomItemspy = spyOn(itemManagerFacadeStub, 'editCustomItem');
      const closePanelspy = spyOn(component, 'closePanel');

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
        parentId: "active area id",
        id: "item selected to be edited",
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

      component.onEditCustomItem(customItem);
      expect(editCustomItemspy).toHaveBeenCalledWith(expectedCustomItem);
      expect(closePanelspy).toHaveBeenCalled();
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

  describe('onEditItemClicked', () => {
    it('should open the side panel containing the Edit Custom Item form if not already open', () => {
      const fixture = TestBed.createComponent(ItemManagerListComponent);
      const component = fixture.componentInstance;
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
      const openCreateCustomItemModalSpy = spyOn(itemManagerFacadeStub, 'openCreateCustomItemModal');
      const closeCreateCustomItemModalSpy = spyOn(itemManagerFacadeStub, 'closeCreateCustomItemModal');

      component.sidePanelOpen = false
          
      component.onEditItemClicked();
      expect(openCreateCustomItemModalSpy).toHaveBeenCalled();
      expect(closeCreateCustomItemModalSpy).not.toHaveBeenCalled();
    });

    it('should close the side panel containing the Edit Custom Item form if already open', () => {
      const fixture = TestBed.createComponent(ItemManagerListComponent);
      const component = fixture.componentInstance;
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
      const openCreateCustomItemModalSpy = spyOn(itemManagerFacadeStub, 'openCreateCustomItemModal');
      const closeCreateCustomItemModalSpy = spyOn(itemManagerFacadeStub, 'closeCreateCustomItemModal');

      component.sidePanelOpen = true
          
      component.onEditItemClicked();
      expect(openCreateCustomItemModalSpy).not.toHaveBeenCalled();
      expect(closeCreateCustomItemModalSpy).toHaveBeenCalled();
    });
  });

  describe('closePanel', () => {
    it('should call itemManagerFacade.closeCreateCustomItemModal', () => {
      const fixture = TestBed.createComponent(ItemManagerListComponent);
      const component = fixture.componentInstance;
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);

      const spy = spyOn(itemManagerFacadeStub, 'closeCreateCustomItemModal');

      component.closePanel();

      expect(spy).toHaveBeenCalled();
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

  describe('onOpen', () => {
    it('should call onOpen() from createCustomItem component', () => {
      const fixture = TestBed.createComponent(ItemManagerListComponent);
      const component = fixture.componentInstance;
      component.createCustomItem = TestBed.createComponent(CreateCustomItemComponent).componentInstance;
      spyOn(component.createCustomItem, "onOpen");

      component.onOpen();

      expect(component.createCustomItem.onOpen).toHaveBeenCalled();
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

  describe('featureFlagData', () => {

    it('should display the mep-filter-grouping-edit-toolbar when feature flag TruEst_EditItem is true', () => {
      const stateService: ItemManagerStateService = TestBed.inject(ItemManagerStateService);      
      stateService.featureFlagData$ = of(<any>{ TruEst_EditItem: true });
      
      const fixture = TestBed.createComponent(ItemManagerListComponent);
      const component = fixture.componentInstance;
      
      fixture.detectChanges();
      const filterGroupingEditToolbar = fixture.debugElement.query(By.css('#filterGroupingEditToolbar'))
       
      fixture.detectChanges();
      console.log(filterGroupingEditToolbar);
      expect(filterGroupingEditToolbar).toBeTruthy();

    });

    it('should not display the mep-filter-grouping-edit-toolbar when feature flag TruEst_EditItem is true', () => {
      const stateService: ItemManagerStateService = TestBed.inject(ItemManagerStateService);      
      stateService.featureFlagData$ = of(<any>{ TruEst_EditItem: false });
      
      const fixture = TestBed.createComponent(ItemManagerListComponent);
      const component = fixture.componentInstance;
      const filterGroupingEditToolbar = fixture.debugElement.query(By.css('#filterGroupingEditToolbar'));
      fixture.detectChanges();

      console.log(filterGroupingEditToolbar);
      expect(filterGroupingEditToolbar).toBeFalsy();

    });

  });

});

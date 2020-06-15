import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { EstimateComponent } from './estimate.component';
import { AddEstimateItemComponent } from '../add-estimate-item/add-estimate-item.component';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { RouterTestingModule } from '@angular/router/testing';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { TwineCommonModule, CommandRouter, CommandInfo, CommandExecuter, MoreKeys, BsComponentModalComponent } from '@hcworkspace/twine-libraries';
import { StoreModule, Store } from '@ngrx/store';
import { EstimateWbsItemContainerComponent } from '../add-estimate-item/estimate-wbs-items/estimate-wbs-item-container/estimate-wbs-item-container.component';
import { EstimateWbsItemRowComponent } from '../add-estimate-item/estimate-wbs-items/estimate-wbs-item-row/estimate-wbs-item-row.component';
import { EstimateClItemRowComponent } from '../add-estimate-item/estimate-cl-items/estimate-cl-item-row/estimate-cl-item-row.component';
import { TakeoffItemsComponent } from '../add-estimate-item/takeoff-items/takeoff-items.component';
import { SystemwbsesFacade, CostLibrariesFacade, AppconfigFacade, CosttypesFacade, EstimatesFacade, EstimateItemsFacade, MEPEstimateDto, EstimateError, MEPAuditViewEstimateItemDto, TwinePersistConfigService, CostLibraryService, WbsItemsFacade } from '@hcworkspace/twine-persist';
import { WjFlexGrid, WjFlexGridColumn, WjFlexGridCellTemplate } from '@grapecity/wijmo.angular2.grid';
import { WjMenu, WjContextMenu } from '@grapecity/wijmo.angular2.input';
import { SelectionMode, CellRange } from "@grapecity/wijmo.grid";
import { Key, DataType } from '@grapecity/wijmo';
//import { TwineContextMenu, ContextMenuCommand } from './view/TwineContextMenu';
//import { EstimateItemsExecuter } from './services/EstimateItemsCommandExecuter';
import { of } from 'rxjs';
//import { CostDto } from '@hcworkspace/twine-persist';
import { CostTypeDto, WbsTypeDto, WbsDto } from '@hcworkspace/twine-persist';
//import { FlexGridUpdatableWrapper } from './spreadsheet/view/FlexGridUpdatableWrapper';
//import { EstimateItemColumn, EstimateItem, Views, AddEstimateTakeOffItem, EstimateCostType } from '../../models/estimate-model';
import { InsertColumnComponent } from './insert-column/insert-column.component';
import {
  CosttypeService,
  WbsTypeService,
  WbsService,
  EstimateService,
  EstimateItemService,
  MEPAuditViewEstimateItemDto as TakeoffServiceEstimateItemDto
} from '@hcworkspace/twine-persist';
import { ViewManagerComponent } from '../view-manager/view-manager.component';
import { ViewPopupComponent } from '../view-popup/view-popup.component';
import { SettingsHelper } from './view/transition.spec';
import { TranslocoHelper } from './spreadsheet/data/WbsItem.spec';
import { GroupSortPanelComponent } from './group-sort/group-sort-panel/group-sort-panel.component';
import { GroupSortRowComponent } from './group-sort/group-sort-row/group-sort-row.component';
import * as $ from 'jquery';
import { TestHelper } from 'libs/twine-libraries/src/test/TestHelper';
import { ViewInfoKeys, ViewInfo, ViewInfoType, ViewOperationData, ViewSettingsDto, ViewColumnInfo } from './spreadsheet/view/ViewInfo';
import { EstimateItem } from './spreadsheet/data/EstimateItem';
import { ViewRow } from './spreadsheet/view/ViewRow';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { AttributeComponent } from '../add-estimate-item/attributes/attribute/attribute.component';

describe('EstimateComponent', () => {
  let component: EstimateComponent;
  let fixture: ComponentFixture<EstimateComponent>;

  beforeEach(async(() => {

    const wbsTypeServiceStub =<any>{
      get() { return of([]); },
      getWbsTypes() { return of([]) }
    }
    const wbsServiceStub =<any>{
      get() { return of([]); }
    }
    const costtypeServiceStub =<any>{
      getAllCostTypes() { return of([]); }
    }
    const estimateServiceStub =<any>{
      getById(id: string) { return of({ id: id }); },
      update(dto: any) { return of(dto) }
    }
    const estimateItemServiceStub =<any>{
      // IF return undefined, UI MUST handle it properly
      getById(id: string) { return of({auditList: []}); },
      delete(request: any) { return of(); },
      add(item: any) { return of(item); }
    }

    const appConfigFacadeStub = {
      setNavMenuExpand() { }
    };
    const estimateFacadeStub = {
      get seletedEstimate$() {
        return of(undefined);
      },
      get error$() {
        return of(undefined);
      },
      selectEstimate: () => { },
      clearEstimatesState: () => { },
    }
    const estimateItemsFacadeStub = {
      get selectedEstimateItems$() {
        return of([]);
      },
      get error$() {
        return of(undefined);
      },
      selectEstimateItems: () => { },
      clearEstimateItemsState: () => { },
      addEstimateItem: () => { }
    }

    const costtypeFacadeStub = <any>{
      get allCosttypes$() {
        return of([]);
      },
      loadAllCostTypes() { },
      clearCostType() { }
    };

    const systemWbsesFacadeStub = <any>{
      get allSystemWbses$() {
        return of([]);
      },
      get deletedWbsType$() {
        return of([]);
      },
      get getUpdated$() {
        return of(undefined);
      },
      get getSelectedWbsTypes$() {
        return of(undefined);
      },
      clearSelectedWbsTypes() { },
      clearSystemwbsesState() { },
      loadAllSystemWbses() { },
      selectWbsTypes() { },
      deleteWbsType() { },
      updateWbsType() { }
    };

    const costLibraryServiceStub = <any>{
      getLibraryForSpreadsheet(id: string) {
        return of({ items: undefined });
      }
    };

    const costLibrariesFacadeStub = <any>{
      get allCostlibraries$() {
        return of([]);
      },
      get costlibrariesWithCostCenters$() {
        return of([]);
      },
      updateCostLibrary: () => { },
      deleteCostLibrary: () => { },
      loadAll() { },
      costLibrariesWithCostCenters: () => { }
    };

    const wbsItemsFacadeStub = <any>{
      get allWbsItems$() {
        return of([]);
      },
      loadAll: () => { },
      clearWbsItemsState: () => { }
    };

    const appSettingsFacadeStub = <any>{
      get userAppData$() {
        return of({value: {settings: {"Views": new ViewSettingsDto()}}});
      },
      saveUserAppSettings: () => { }
    };

    TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        MatIconModule,
        FormsModule,
        HttpClientModule,
        TwineCommonModule,
        StoreModule.forRoot({}),
        TranslocoTestingModule,
        TranslocoLocaleModule.init()
      ],
      declarations: [EstimateComponent, AddEstimateItemComponent, TakeoffItemsComponent, EstimateClItemRowComponent, EstimateWbsItemRowComponent,
        AttributeComponent, EstimateWbsItemContainerComponent, WjMenu, WjContextMenu, WjFlexGrid, WjFlexGridColumn,
        WjFlexGridCellTemplate, InsertColumnComponent, ViewManagerComponent, ViewPopupComponent, GroupSortPanelComponent, GroupSortRowComponent],
      providers: [
        { provide: Store },
        {
          provide: SystemwbsesFacade,
          useFactory: {}
        },
        { provide: CostLibrariesFacade, useFactory: {} },
        { provide: TwinePersistConfigService, useValue: {} },
        { provide: AppconfigFacade, useFactory: () => appConfigFacadeStub },
        { provide: CosttypesFacade, useFactory: () => costtypeFacadeStub },
        { provide: EstimatesFacade, useFactory: () => estimateFacadeStub },
        { provide: EstimateItemsFacade, useFactory: () => estimateItemsFacadeStub },
        {
          provide: SystemwbsesFacade,
          useFactory: () => systemWbsesFacadeStub
        },
        { provide: CostLibrariesFacade, useFactory: () => costLibrariesFacadeStub },
        { provide: CostLibraryService, useFactory: () => costLibraryServiceStub },
        { provide: WbsItemsFacade, useFactory: () => wbsItemsFacadeStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
       // TranslocoHelper.getServiceStub(),
       // SettingsHelper.getFacadeStub(),
        { provide: WbsTypeService, useFactory: () => wbsTypeServiceStub },
        { provide: WbsService, useFactory: () => wbsServiceStub },
        { provide: CosttypeService, useFactory: () => costtypeServiceStub },
        { provide: EstimateService, useFactory: () => estimateServiceStub },
        { provide: EstimateItemService, useFactory: () => estimateItemServiceStub },
        { provide: ApplicationSettingsFacade, useFactory: () => appSettingsFacadeStub }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    TranslocoHelper.translationEstimateFieldsLoader();
    fixture = TestBed.createComponent(EstimateComponent);
    component = fixture.componentInstance;
    // let commandRouter = new CommandRouter();
    // let commandInfo = new CommandInfo();
    // let column = new EstimateItemColumn;
    // column.binding = 'estimate';
    // component.estimateColumns = [column, new EstimateItemColumn(), new EstimateItemColumn()];
    // commandInfo.getMenuLabel;
    // component.menu = new TwineContextMenu(commandRouter, commandInfo);
    // component.commandExecuter = new EstimateItemsExecuter(component);
    // commandRouter.addCommandExecuter(new CommandExecuter('estimateItems', new Object));
    // component.data = [new EstimateItem];
    // component.data[0].id = '123';
    // component.takeoffLoading = false;
    // let menuCommands = [new ContextMenuCommand('estimateItems.HideColumn', 'test', new CommandRouter(), 2)];
    // component.menuItems = menuCommands;
    // component.menu.menuItems = menuCommands;
    // component.getMenuItems;
    // component.menu.menuItems = [new ContextMenuCommand('estimateItems.RemoveColumn', 'test', new CommandRouter(), 2)];
    // component.estimateAddItemPopup = new BsComponentModalComponent();
    // component.estimateAddItemPopup.id = '1234'
    // component.estimateAddItemPopup.hide();
    fixture.detectChanges();
  });

  it('should create', () => {
     expect(component).toBeTruthy();
     expect(component.selectionMode).toBe(SelectionMode.MultiRange);
  });

  it('initialize', () => {
    component.initialize();
    expect(component.selectedEstimateView).toBe(ViewInfoKeys.Takeoff);
    expect(component.views.length).toBe(8);
    expect(component.views.filter(v => v.type === ViewInfoType.TrimbleSupplied).length).toBe(8);
    expect(component.views[0].id).toBe(ViewInfoKeys.Takeoff);
    expect(component.views[0].type).toBe(ViewInfoType.TrimbleSupplied);
  });

  it('gotEstimate', () => {
    const ctSvc = TestBed.get(CosttypeService);
    const spy1 = spyOn(ctSvc, 'getAllCostTypes').and.returnValue(of([]));

    const wtSrv = TestBed.get(WbsTypeService);
    const spy2 = spyOn(wtSrv, 'get').and.returnValue(of([]));

    const wiSvc = TestBed.get(WbsService);
    const spy3 = spyOn(wiSvc, 'get').and.returnValue(of([]));

    let estimate = new MEPEstimateDto();
    estimate.id = '1';
    estimate.name = 'test';
    const esSvc = TestBed.get(EstimateService);
    const spy4 = spyOn(esSvc, 'getById').and.returnValue(of(estimate));

    let result: any = { };
    result.auditList = new Array<TakeoffServiceEstimateItemDto>();
    const eiSvc = TestBed.get(EstimateItemService);
    const spy5 = spyOn(eiSvc, 'getById').and.returnValue(of(result));

    component.gotEstimate('1');

    expect(spy1).toHaveBeenCalled();
    expect(spy2).toHaveBeenCalled();
    expect(spy3).toHaveBeenCalled();
    expect(spy4).toHaveBeenCalled();
    expect(spy5).toHaveBeenCalled();

    expect(component.takeoffLoading).toBeFalsy();
    expect(component.estimate).toBeDefined();
    expect(component.estimate.id).toBe('1');
    expect(component.estimate.name).toBe('test');
  });

  it('doProcessAddedEstimateItems', () => {
    let mepEstimateDto = new MEPEstimateDto();
    mepEstimateDto.id = '1';
    mepEstimateDto.name = 'test';
    const esSvc = TestBed.get(EstimateService);
    spyOn(esSvc, 'getById').and.returnValue(of(mepEstimateDto));

    let result: any = { };
    const eiSvc = TestBed.get(EstimateItemService);
    spyOn(eiSvc, 'getById').and.returnValue(of(result));
    const spy = spyOn(eiSvc, 'add').and.returnValue(of());

    component.gotEstimate('1');

    let estimateItems: EstimateItem[] = [new EstimateItem(component.estimate, "ei1")];

    component.doProcessAddedEstimateItems(estimateItems);

    expect(spy).toHaveBeenCalled();
    //expect(mepEstimateDto.modifiedDate).toBeDefined();
  });

  // Grid has some columns
  it('columnHeaderBackgroundColor', () => {
    expect(component.columnIsLastVisible(component.flexGrid.columns.length - 1)).toBeTruthy();

    component.flexGrid.selection = new CellRange(0, 2, 0, 2);
    expect(component.columnHeaderBackgroundColor(2)).toBe("#DDDDDD");
    expect(component.columnHeaderBackgroundColor(3)).toBe("#EEEEEE");
  });

  it('should hide and unhide column to left', () => {
    expect(component.viewStatePreMep.getViewInfo()).toBeDefined();
    // Use cmd executer to increase coverage
    expect(component.commandExecuter.queryHideColumn(undefined)).toBeTruthy();

    component.commandExecuter.executeHideColumn(2);
    expect(component.viewStatePreMep.viewStateColumns.columns[2].hidden).toBe(true);
    expect(component.viewHasBeenEdited).toBeTruthy();

    expect(component.commandExecuter.queryUnhideColumnLeft(undefined, 3)).toBeTruthy();
    component.unhideColumnLeft(3);
    expect(component.viewStatePreMep.viewStateColumns.columns[2].hidden).toBe(false);

    component.commandExecuter.executeHideColumn(2);
    expect(component.commandExecuter.executeUnhideColumnLeft(3)).toBeTruthy();
  });

  it('should hide and unhide column to right', () => {
    component.viewStatePreMep.viewStateColumns.hideColumn(2);
    expect(component.viewStatePreMep.viewStateColumns.columns[2].hidden).toBe(true);
    expect(component.columnToRightIsHidden(1)).toBeTruthy();

    expect(component.commandExecuter.queryUnhideColumnRight(undefined, 1)).toBeTruthy();
    component.commandExecuter.executeUnhideColumnRight(1);
    expect(component.viewStatePreMep.viewStateColumns.columns[2].hidden).toBe(false);
  });

  it('remove column', () => {
    let column1 = new ViewColumnInfo("code", "Code", DataType.String);
    let column2 = new ViewColumnInfo("description", "Description", DataType.String);
    let column3 = new ViewColumnInfo("takeoffQuantity", "Qty", DataType.Number);
    let column4 = new ViewColumnInfo("takeoffUnit", "Unit", DataType.String);

    component.viewStatePreMep.getViewInfo().columns = [column1, column2, column3, column4];
    expect(component.commandExecuter.queryRemoveColumn(undefined)).toBeTruthy();

    component.commandExecuter.executeRemoveColumn(1);
    expect(component.viewStatePreMep.getViewInfo().columns.length).toBe(3);
    expect(component.viewStatePreMep.getViewInfo().columns[1].fieldName).toBe("takeoffQuantity");
  });

  // View UTs
  describe('changeView', () => {
    it('no change', () => {
      // Setup
      let vi = ViewInfo.create(ViewInfoType.TrimbleSupplied, ViewInfoKeys.Takeoff, ViewInfoKeys.Takeoff)
      component.viewStatePreMep.setViewInfo(vi);
      component.views = [vi, ViewInfo.create(ViewInfoType.TrimbleSupplied, 'Labor', '2')];

      component.changeView('2');
      fixture.detectChanges();

      expect(component.viewStatePreMep.getViewInfo().id).toBe(component.views[1].id);
      expect(component.selectedEstimateView).toBe(component.views[1].id);

      expect(component.chipItems.length).toBe(0);
    });

    it('onPromptSave', () => {
      let helper = new TestHelper(fixture.debugElement);
      expect(component.confirmModal).toBeDefined();
      expect($('#bs-confirm').hasClass('show')).toBeFalsy();

      // Just check if modal can show and hide
      component.onPromptSave('Labor');
      fixture.detectChanges();

      expect($('#bs-confirm').hasClass('show')).toBeTruthy();
      helper.cantHaveIds(['logic-bs-confirm']);
    });

    it('confirmOk', () => {
      // Setup
      let vi = ViewInfo.create(ViewInfoType.TrimbleSupplied, ViewInfoKeys.Takeoff, ViewInfoKeys.Takeoff)
      component.viewStatePreMep.setViewInfo(vi);

      component.confirmSaveOk();
      fixture.detectChanges();

      expect($('#view-modal').hasClass('show')).toBeTruthy();
      expect(component.viewPopup.operation).toBe(ViewInfoKeys.SaveAs);
    });

    it('confirmCancel', () => {
      // Add 1 UV
      component.viewInfoLoader.addViewInfo(ViewInfo.create(ViewInfoType.User, 'My Takeoff', '2'));
      let uv = ViewInfo.create(ViewInfoType.User, 'My Takeoff', '2');
      component.views = [uv];
      component.viewStatePreMep.setViewInfo(uv);
      uv.changedByUser = true;

      component.confirmSaveCancel();
      expect(component.views[0].changedByUser).toBeFalsy();
    });
  });

  describe('onViewMenu', () => {
    it('common', () => {
      expect(component.viewMenuResult).toBeUndefined();
      expect(component.viewModalStyle).toBeDefined();
      expect(component.viewModal).toBeDefined();
      expect(component.viewPopup).toBeDefined();
    });

    it(ViewInfoKeys.SaveAs, () => {
      expect($('#view-modal').hasClass('show')).toBeFalsy();

      // Just check if modal can show and hide; w/o proper setup, view state has view named empty
      component.onViewMenu(ViewInfoKeys.SaveAs);
      expect($('#view-modal').hasClass('show')).toBeTruthy();

      component.closeViewModal(undefined);
      expect($('#view-modal').hasClass('show')).toBeFalsy();
    });
    it(ViewInfoKeys.Rename, () => {
      component.onViewMenu(ViewInfoKeys.Rename);
      expect($('#view-modal').hasClass('show')).toBeTruthy();
    });
    it(ViewInfoKeys.Default, () => {
      expect(component.viewInfoLoader.getDefaultViewId()).toBe(ViewInfoKeys.Takeoff);
      component.viewStatePreMep.setViewInfo(ViewInfo.create(ViewInfoType.TrimbleSupplied, 'Labor', '2'));
      component.onViewMenu(ViewInfoKeys.Default);
      expect(component.viewInfoLoader.getDefaultViewId()).toBe('2');
    });
    it(ViewInfoKeys.Save, () => {
      // Add 1 UV
      component.viewInfoLoader.addViewInfo(ViewInfo.create(ViewInfoType.User, 'My Takeoff', '2'));
      let uv = ViewInfo.create(ViewInfoType.User, 'My Takeoff', '2');
      component.views = [uv];
      component.viewStatePreMep.setViewInfo(uv);
      uv.changedByUser = true;

      component.onViewMenu(ViewInfoKeys.Save);
      expect(component.views[0].changedByUser).toBeFalsy();
    });

    it(MoreKeys.Delete, () => {
      component.onViewMenu(MoreKeys.Delete);
      expect($('#view-modal').hasClass('show')).toBeTruthy();
    });
    it(MoreKeys.Duplicate, () => {
      component.onViewMenu(MoreKeys.Duplicate);
      expect($('#view-modal').hasClass('show')).toBeTruthy();
    });
  });

  describe('closeViewModal', () => {
    it(MoreKeys.Duplicate, () => {
      let data = new ViewOperationData(MoreKeys.Duplicate);
      data.view = ViewInfo.create(ViewInfoType.TrimbleSupplied, ViewInfoKeys.Takeoff, ViewInfoKeys.Takeoff);
      data.clone = ViewInfo.create(ViewInfoType.User, 'My Takeoff', '2');
      spyOn(component.snackbarService.onShow, 'emit');

      component.closeViewModal(data);
      expect(component.viewMenuResult).toBeDefined();
      expect(component.snackbarService.onShow.emit).toHaveBeenCalled();
    });

    it(ViewInfoKeys.Rename, () => {
      // Add 1 UV
      component.viewInfoLoader.addViewInfo(ViewInfo.create(ViewInfoType.User, 'User1', '1'));

      let data = new ViewOperationData(ViewInfoKeys.Rename);
      data.view = ViewInfo.create(ViewInfoType.User, 'User1', '1');
      component.viewStatePreMep.setViewInfo(data.view);
      spyOn(component.snackbarService.onShow, 'emit');

      component.closeViewModal(data);
      expect(component.viewMenuResult).toBeDefined();
      expect(component.snackbarService.onShow.emit).toHaveBeenCalled();
    });

    it(MoreKeys.Delete, () => {
      let data = new ViewOperationData(MoreKeys.Delete);
      data.view = ViewInfo.create(ViewInfoType.User, 'My Takeoff', '2');
      component.views = [ViewInfo.create(ViewInfoType.TrimbleSupplied, ViewInfoKeys.Takeoff, ViewInfoKeys.Takeoff)];
      spyOn(component.snackbarService.onShow, 'emit');

      component.closeViewModal(data);
      expect(component.viewMenuResult).toBeDefined();
      expect(component.snackbarService.onShow.emit).toHaveBeenCalled();
      expect(component.selectedEstimateView).toBe(ViewInfoKeys.Takeoff);
      expect(component.viewStatePreMep.getViewInfo().id).toBe(ViewInfoKeys.Takeoff);
    });

    it(ViewInfoKeys.SaveAs, () => {
      // Add 1 UV
      component.viewInfoLoader.addViewInfo(ViewInfo.create(ViewInfoType.User, 'User1', '1'));
      component.views = [ViewInfo.create(ViewInfoType.User, 'User1', '1')];
      component.viewStatePreMep.setViewInfo(component.views[0]);

      let data = new ViewOperationData(ViewInfoKeys.SaveAs);
      data.view = component.views[0];
      data.view.changedByUser = true;
      data.clone = ViewInfo.create(ViewInfoType.User, 'User2', '2');

      component.closeViewModal(data);
      expect(component.selectedEstimateView).toBe('2');
      expect(component.views[0].changedByUser).toBeFalsy();

      // Save it again
      data.view.changedByUser = true;
      component.closeViewModal(data);
      expect(component.views[0].changedByUser).toBeFalsy();
    });
  });

  describe('Deactivate', () => {
    beforeEach(() => {
      // Add 1 UV
      component.viewInfoLoader.addViewInfo(ViewInfo.create(ViewInfoType.User, 'User1', '1'));

      component.views = [ViewInfo.create(ViewInfoType.User, 'User1', '1')];
      component.viewStatePreMep.setViewInfo(component.views[0]);
    });

    it('canDeactivate', () => {
      expect(component.canDeactivate()).toBeTruthy();

      component.views[0].changedByUser = true;
      fixture.detectChanges();

      expect(component.canDeactivate()).toBeDefined();
      expect($('#bs-confirm').hasClass('show')).toBeTruthy();
    });

    it('confirmSaveOk', () => {
      component.views[0].changedByUser = true;
      spyOn(component.promptSaveSubject, 'emit');

      component.canDeactivate()
      component.confirmSaveOk();
      fixture.detectChanges();

      expect(component.promptSaveSubject.emit).toHaveBeenCalled();
    });

    it('closeViewModal', () => {
      component.views[0].changedByUser = true;
      component.canDeactivate();
      component.closeViewModal(undefined);

      fixture.detectChanges();
      expect(component.views[0].changedByUser).toBeFalsy();
    });
  });

  // Test coverage for now; testing row CRUD is more like integration test, w/ various underlying parts, all leading to the GRID!
  describe('Row management', () => {
    it('Navigate up/down', () => {
      expect(component.onKeyDownGrid({code: 'Delete', preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent)).toBeUndefined();
      expect(component.onKeyDownGrid({code: 'KeyC', ctrlKey: true, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent)).toBeUndefined();
      expect(component.onKeyDownGrid({code: 'KeyV', ctrlKey: true, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent)).toBeUndefined();

      component.onKeyUpCopy({keyCode: Key.Enter, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent);
      component.onKeyUpCopy({keyCode: Key.Space, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent);

      component.onKeyUpPaste({keyCode: Key.Enter, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent);
      component.onKeyUpPaste({keyCode: Key.Space, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent);

      component.onKeyUpDelete({keyCode: Key.Enter, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent);
      component.onKeyUpDelete({keyCode: Key.Space, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent);
    });

    function setupGrid() {
      let estimate = new MEPEstimateDto();
      estimate.id = '1';
      estimate.name = 'test';
      const esSvc = TestBed.get(EstimateService);
      spyOn(esSvc, 'getById').and.returnValue(of(estimate));

      let result: any = { };
      result.auditList = new Array<TakeoffServiceEstimateItemDto>();
      const eiSvc = TestBed.get(EstimateItemService);
      spyOn(eiSvc, 'getById').and.returnValue(of(result));

      // Haven't figured out the right way. Now deleting an EI will give you strange "addNewItem Result"!
      let adds = [];
      let temp1 = [{}];
      eiSvc.add(temp1[0]).subscribe(result => {
        adds.push(result);
      });

      let deletes = [];
      let temp2 = [{}];
      eiSvc.delete(temp2[0]).subscribe(result => {
        deletes.push(result);
      });

      // REQUIRED or VS will have null grid wrapper
      component.initializeGrid();
      component.gotEstimate('1');
    }

    it('Delete, copy and paste w/ real rows', () => {
      setupGrid();
      let estimateItems: EstimateItem[] = [];

      const numRows = 3;
      for (let i = 1; i <= numRows; i++) {
        let ei = new EstimateItem(component.estimate, "ei" + i);
        estimateItems.push(ei);
      }


      // Add 3 rows
      component.transition.addEstimateItems(component.estimate, estimateItems);
      expect(component.viewStatePreMep.viewStateRows.rowCount).toBe(3);
      expect(ViewRow.isDummyRow(component.flexGrid.rows[0])).toBeFalsy();
      expect(ViewRow.isEmptyBottomRow(component.flexGrid.rows[numRows])).toBeTruthy();

      component.viewStatePreMep.viewStateRows.selectRows(0, 0);
      expect(component.viewStatePreMep.grid.getSelectedRows().length).toBe(1);

      // Delete 1st row
      expect(component.commandExecuter.queryClipboardDelete(undefined)).toBeTruthy();
      expect(component.commandExecuter.executeClipboardDelete()).toBeTruthy();
      expect(ViewRow.isDummyRow(component.flexGrid.rows[0])).toBeFalsy();
      expect(ViewRow.isEmptyBottomRow(component.flexGrid.rows[numRows - 1])).toBeTruthy();
      expect(component.viewStatePreMep.viewStateRows.rowCount).toBe(numRows - 1);

      // Select 2 rows 
      component.viewStatePreMep.viewStateRows.selectRows(0, 1);
      expect(component.commandExecuter.queryClipboardCopy(undefined)).toBeTruthy();
      expect(component.commandExecuter.executeClipboardCopy()).toBeTruthy();

      // Then paste them
      expect(component.commandExecuter.queryClipboardPaste(undefined)).toBeTruthy();
      expect(component.commandExecuter.executeClipboardPaste()).toBeTruthy();
      expect(component.viewStatePreMep.viewStateRows.rowCount).toBe(numRows+1);
       
    //   expect(ViewRow.isDummyRow(component.flexGrid.rows[numRows - 1])).toBeFalsy();
    //   expect(ViewRow.isEmptyBottomRow(component.flexGrid.rows[numRows])).toBeTruthy();

    //   // Row header color
    //   component.flexGrid.selection = new CellRange(0, 2, 0, 2);
    //   expect(component.rowHeaderBackgroundColor(0)).toBe("#DDDDDD");
    //   expect(component.rowHeaderBackgroundColor(1)).toBe("#EEEEEE");
    });

    it('Delete cells', () => {
      setupGrid();

      let ei = new EstimateItem(component.estimate, "ei1");
      ei.code = '10';
      ei.description = 'U210';
      component.transition.addEstimateItems(component.estimate, [ei]);

      component.flexGrid.select(new CellRange(0, 1, 0, 1));
      expect(component.flexGrid.rows[0].dataItem.description).toBe('U210');

      // Delete description
      expect(component.commandExecuter.executeClipboardDelete()).toBeTruthy();
      expect(component.flexGrid.rows[0].dataItem.description).toBe('');
    });
  });

  // it('should hide popup', () => {
  //   component.estimateAddItemPopup = undefined;
  //   component.hideEstimateAddItemPopup(undefined, 'cancel');

  //   component.estimateAddItemPopup = new BsComponentModalComponent();
  //   component.estimateAddItemPopup.id = '1234'
  //   component.estimateAddItemPopup.hide();
  //   component.hideEstimateAddItemPopup(undefined, 'cancel');
  //   expect(component.estimateAddItemPopup.hide).toBeTruthy();

  //   component.hideEstimateAddItemPopup(undefined, 'ok');
  //   expect(component.estimateAddItemPopup.hide).toBeTruthy();
  // });

  // it('should display the menu items', () => {
  //   component.menu = new TwineContextMenu(new CommandRouter(), new CommandInfo());
  //   component.menuItems;
  //   expect(component.menu.items).toBeTruthy();
  // });

  it('should display add item modal popup', () => {
    let systemWbsesFacadeStub = TestBed.get(SystemwbsesFacade);
    let costLibrariesFacadeStub = TestBed.get(CostLibrariesFacade);
    let costLibraryServiceStub = TestBed.get(CostLibraryService);
    let wbsTypeService = TestBed.get(WbsTypeService);
    let settingsServiceStub = TestBed.get(ApplicationSettingsFacade);

    component.estimateAddItemPopup = new BsComponentModalComponent();
    component.estimateAddItem = new AddEstimateItemComponent(systemWbsesFacadeStub, costLibrariesFacadeStub, costLibraryServiceStub, wbsTypeService, settingsServiceStub);

    component.showEstimateAddItemPopup();

    //const spy = spyOn(component.estimateAddItem, 'initialize');
    const spy1 = spyOn(component.estimateAddItemPopup, 'show');
    component.showEstimateAddItemPopup();
    //expect(spy).toHaveBeenCalled();
    expect(spy1).toHaveBeenCalled();

    // Hide it
    const spy2 = spyOn(component.estimateAddItemPopup, 'hide')
    component.hideEstimateAddItemPopup(undefined, 'cancel');
    expect(spy2).toHaveBeenCalled();
  });

  it('onMouseEnterColumnHeader', () => {
    let column1 = new ViewColumnInfo("code", "Code", DataType.String);
    let column2 = new ViewColumnInfo("description", "Description", DataType.String);
    let column3 = new ViewColumnInfo("takeoffQuantity", "Qty", DataType.Number);
    let column4 = new ViewColumnInfo("takeoffUnit", "Unit", DataType.String);
    component.viewStatePreMep.getViewInfo().columns = [column1, column2, column3, column4];
    component.onMouseEnterColumnHeader(column2.fieldName);
    expect(component.hoveringColumnFieldName).toEqual(column2.fieldName);

    component.onMouseLeaveColumnHeader(column2.fieldName);
    expect(this.hoveringColumnFieldName).toBeFalsy;
  });

  it('is hovering', () => {
    let column1 = new ViewColumnInfo("code", "Code", DataType.String);
    let column2 = new ViewColumnInfo("description", "Description", DataType.String);
    let column3 = new ViewColumnInfo("takeoffQuantity", "Qty", DataType.Number);
    let column4 = new ViewColumnInfo("takeoffUnit", "Unit", DataType.String);
    component.viewStatePreMep.getViewInfo().columns = [column1, column2, column3, column4];
    component.onMouseEnterColumnHeader(column2.fieldName);
    expect(component.hoveringColumnFieldName).toEqual(column2.fieldName);
    expect(component.isHovering(column2.fieldName)).toBeTruthy;
  });

  // it('ngOnInit', () => {
  //   let estimate = new EstimateDto()
  //   const estimateFacade = TestBed.get(EstimatesFacade);
  //   const spy = spyOnProperty(estimateFacade, 'seletedEstimate$').and.returnValue(of(estimate));
  //   component.ngOnInit();
  //   expect(spy).toHaveBeenCalled();
  //   fixture.detectChanges();

  //   let error = new EstimateError('select', 'error');
  //   const spy1 = spyOnProperty(estimateFacade, 'error$');
  //   spy1.and.returnValue(of(error));
  //   component.ngOnInit();

  //   let addError = new EstimateError('add', 'error');
  //   spy1.and.returnValue(of(addError));
  //   component.ngOnInit();

  //   let invalidError = new EstimateError('invalid', 'error');
  //   spy1.and.returnValue(of(invalidError));
  //   component.ngOnInit();

  //   expect(spy1).toHaveBeenCalled();

  //   component.data = [];
  //   component.takeoffLoading = false;
  //   let items = [new EstimateItemDto(), new EstimateItemDto()];
  //   const estimateItemFacade = TestBed.get(EstimateItemsFacade);
  //   const spy2 = spyOnProperty(estimateItemFacade, 'selectedEstimateItems$');
  //   spy2.and.returnValue(of({ auditList: items }))
  //   component.ngOnInit();

  //   expect(component.data.length).toBe(2);

  //   spy2.and.returnValue(of({ auditList: undefined }))
  //   component.ngOnInit();

  //   expect(component.data.length).toBe(0);

  //   const spy3 = spyOnProperty(estimateItemFacade, 'error$').and.returnValue(of(error));
  //   component.ngOnInit();
  //   expect(spy3).toHaveBeenCalled();
  // })

  // it('error check in persist', () => {
  //   const estimateItemFacade = TestBed.get(EstimateItemsFacade);
  //   const estimateFacade = TestBed.get(EstimatesFacade);

  //   let error1 = new EstimateError("add", 'error');
  //   const estimateItemspy = spyOnProperty(estimateItemFacade, 'error$').and.returnValue(of(error1));
  //   component.ngOnInit();
  //   expect(estimateItemspy).toHaveBeenCalled();
  //   fixture.detectChanges();

  //   const estimateSpy = spyOnProperty(estimateFacade, 'error$').and.returnValue(of(error1));
  //   component.ngOnInit();
  //   expect(estimateSpy).toHaveBeenCalled();
  //   fixture.detectChanges();
  // });

  // it('should get context menu items', () => {
  //   component.selectedEstimateView = Views.AllDetailsView;
  //   component.getMenuItems();
  //   expect(component.selectedEstimateView).toBe(2);
  // });

  // it('onContextMenu', () => {
  //   let column1 = new EstimateItemColumn();
  //   column1.binding = 'sno'
  //   column1.disableSorting = true;
  //   column1.allowSorting = false;

  //   let column2 = new EstimateItemColumn();
  //   column2.binding = 'description';
  //   column2.disableSorting = false;
  //   column2.allowSorting = false;

  //   let column3 = new EstimateItemColumn();
  //   column3.binding = 'takeoffquantity';
  //   column3.disableSorting = false;
  //   column3.allowSorting = false;

  //   component.estimateColumns = [column1, column2, column3];
  //   component.selectedEstimateView = Views.AllDetailsView;

  //   let colIndex = 0;
  //   component.onContextMenu(colIndex);
  //   expect(component.estimateColumns[colIndex].allowSorting).toBe(false);

  //   colIndex = 1;
  //   component.onContextMenu(colIndex);
  //   expect(component.estimateColumns[colIndex].allowSorting).toBe(true);

  //   colIndex = 2;
  //   component.selectedEstimateView = Views.TakeOffView;
  //   component.onContextMenu(colIndex);
  //   expect(component.estimateColumns[colIndex].allowSorting).toBe(false);
  // });

  // it('should able to change the view', () => {
  //   let column = new EstimateItemColumn();
  //   component.estimateColumns = [new EstimateItemColumn(), column, new EstimateItemColumn()];
  //   component.changeView(2);
  //   expect(component.selectedEstimateView).not.toEqual(Views.TakeOffView);
  //   fixture.detectChanges();

  //   component.data = [new EstimateItem, new EstimateItem];
  //   let estColumn = new EstimateItemColumn();
  //   component.estimateColumns = [new EstimateItemColumn(), estColumn, new EstimateItemColumn()];
  //   component.changeView(1);
  //   expect(component.selectedEstimateView).toEqual(Views.TakeOffView);
  // });

  // Column UTs
  it('showInsertColumnModal', () => {
    const spy1 = spyOn(component.insertColumnModal, 'show');
    component.showInsertColumnModal();
    expect(spy1).toHaveBeenCalled();
  });

  // it('should sort column on clicking Sort ColumnA-Z from Context Menu', () => {
  //   let column_index = 2;
  //   let isAscending = true;
  //   component.sortColumn(column_index, isAscending);
  //   expect(component.flexGrid.columns[column_index].currentSort).toBe('+');
  // });

  // it('should sort column on clicking Sort ColumnZ-A from Context Menu', () => {
  //   let isAscending = false;
  //   let column_index = 1;
  //   component.sortColumn(column_index, isAscending);
  //   expect(component.flexGrid.columns[column_index].currentSort).toBe('-');
  // });

  // it('dragged column', () => {
  //   component.contextMenuOpen(event);

  //   component.draggedColumn(event);
  //   expect(component._gridWrapper).toBeFalsy();

  //   component._gridWrapper = new FlexGridUpdatableWrapper(component.flexGrid);
  //   component.draggedColumn(event);
  //   expect(component._gridWrapper).toBeTruthy();
  // });

  // it('should hide estimate add item popup', () => {
  //   component.estimate = new EstimateDto();
  //   component.estimate.id = "12";
  //   component.estimateAddItemPopup = new BsComponentModalComponent();
  //   component.estimateAddItemPopup.id = '1234'
  //   component.estimateAddItemPopup.hide();
  //   let cost = new CostDto();
  //   cost.costTypeId = '12'
  //   let items = new TakeOffItem();
  //   let takeOffItem = new AddEstimateTakeOffItem();
  //   takeOffItem.id = '1234';
  //   takeOffItem.description = "test description";
  //   takeOffItem.takeOffUnit = 'sqft';
  //   takeOffItem.costs = { cost };
  //   items.TakeOffItems = [takeOffItem, new AddEstimateTakeOffItem()];

  //   items.TakeOffItems[0].costs = { cost };
  //   component.costTypes = [new EstimateCostType(), new EstimateCostType()];
  //   component.costTypes[0].id = '12';
  //   component.costTypes[0].costTypeTemplate = new CostTypeDto();
  //   component.costTypes[0].costTypeTemplate.id = '1'
  //   component.hideEstimateAddItemPopup(items, 'ok');
  //   expect(component.costTypes).toBeTruthy();
  // });

  // it('hideEstimateAddItemPopup', () => {
  //   component.estimate = new EstimateDto();
  //   component.estimate.id = "13";
  //   component.data = [new EstimateItem(), new EstimateItem()];
  //   let item = new TakeOffItem();
  //   item.TakeOffItems = [new AddEstimateTakeOffItem(), new AddEstimateTakeOffItem()];
  //   let cost = new CostDto();
  //   cost.costTypeId = '12'
  //   item.TakeOffItems[0].costs = { cost };
  //   component.costTypes = [new EstimateCostType(), new EstimateCostType()];
  //   component.costTypes[0].id = '12';
  //   component.costTypes[0].costTypeTemplate = new CostTypeDto();
  //   component.costTypes[0].costTypeTemplate.id = '3'
  //   component.hideEstimateAddItemPopup(item, 'ok');
  //   expect(component.costTypes).toBeTruthy();
  // })

  // it('hideEstimateAddItemPopup1', () => {
  //   component.estimate = new EstimateDto();
  //   component.estimate.id = "14";
  //   component.estimateAddItemPopup = new BsComponentModalComponent();
  //   component.estimateAddItemPopup.id = '1234'
  //   component.estimateAddItemPopup.hide();
  //   let item = new TakeOffItem();
  //   item.TakeOffItems = [new AddEstimateTakeOffItem(), new AddEstimateTakeOffItem()];

  //   let cost1 = new CostDto();
  //   cost1.costTypeId = '12'
  //   item.TakeOffItems[0].costs = { cost1 };
  //   component.costTypes = [new EstimateCostType(), new EstimateCostType()];
  //   component.costTypes[0].id = '12';
  //   // component.costTypes[0].costTypeTemplate = new CostTypeDto();
  //   // component.costTypes[0].costTypeTemplate.id = '3'
  //   component.hideEstimateAddItemPopup(item, 'ok');
  //   expect(component.costTypes).toBeTruthy();
  // })

  it('should click menu item', () => {
    const sender = component.ctxMenu;
    sender.selectedIndex = 0;
    fixture.detectChanges();
    component.menuItemClicked(sender);
  })

  // it('get all cost types using facade in ngOninit()', () => {
  //   const costType = new CostTypeDto();
  //   const costTypesFacade = TestBed.get(CosttypesFacade);
  //   const costTypesSpy = spyOnProperty(costTypesFacade, 'allCosttypes$').and.returnValue(of([costType]));
  //   component.ngOnInit();
  //   expect(costTypesSpy).toHaveBeenCalled();
  // })

  // it('remove column with context menu', () => {
  //   let column_index = 2;
  //   let menuCommand = new ContextMenuCommand('estimateItems.RemoveColumn', 'test', new CommandRouter(), 2)
  //   component.columnFilter(column_index, menuCommand);
  //   expect(component.estimateColumns[column_index].hidden).toBe(false);
  // });

  // it('else part of column filter', () => {
  //   let column_index = 2;
  //   let menuCommand = new ContextMenuCommand('test.column', 'test', new CommandRouter(), 2)
  //   component.columnFilter(column_index, menuCommand);
  //   expect(component.columnFilter(column_index, menuCommand)).toBe(true);
  // });

  // Side panel
  it('onOpenSidePanel', () => {
    const spy1 = spyOn(component.sidePanel, 'show');
    component.onOpenSidePanel();
    expect(spy1).toHaveBeenCalled();

    component.onCloseSidePanel();
  });

  /*describe('group/sort', () => {
    // TODO: Group/sort row and chip DnD
    // TODO:  toggleCollapseExpand
  });*/

  // TODO: Grid cell/row header
});

import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { StoreModule, Store } from '@ngrx/store';
import { WjFlexGrid, WjFlexGridColumn, WjFlexGridCellTemplate } from '@grapecity/wijmo.angular2.grid';
import { WjMenu, WjContextMenu } from '@grapecity/wijmo.angular2.input';
import { CellRange } from '@grapecity/wijmo.grid';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { of } from 'rxjs';
import * as $ from 'jquery';

import { EstimateComponent } from './estimate.component';
import { AddEstimateItemComponent } from '../add-estimate-item/add-estimate-item.component';
import { TwineCommonModule, MoreKeys } from '@hcworkspace/twine-libraries';
// Long path
import { EstimateWbsItemContainerComponent } from '../add-estimate-item/estimate-wbs-items/estimate-wbs-item-container/estimate-wbs-item-container.component';
import { EstimateWbsItemRowComponent } from '../add-estimate-item/estimate-wbs-items/estimate-wbs-item-row/estimate-wbs-item-row.component';
import { EstimateClItemRowComponent } from '../add-estimate-item/estimate-cl-items/estimate-cl-item-row/estimate-cl-item-row.component';
import { TakeoffItemsComponent } from '../add-estimate-item/takeoff-items/takeoff-items.component';
import {
  SystemwbsesFacade,
  CostLibrariesFacade,
  AppconfigFacade,
  CosttypesFacade,
  EstimatesFacade,
  EstimateItemsFacade,
  MEPEstimateDto,
  TwinePersistConfigService,
  CostLibraryService,
  WbsItemsFacade,
  FeatureFacade,
  UnitsFacade
} from '@hcworkspace/twine-persist';
import { AddEstimateTakeOffItem } from '../../models/estimate-model';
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
import { TranslocoHelper } from './spreadsheet/data/WbsItem.spec';
import { GroupSortPanelComponent } from './group-sort/group-sort-panel/group-sort-panel.component';
import { GroupSortRowComponent } from './group-sort/group-sort-row/group-sort-row.component';
import { TestHelper } from 'libs/twine-libraries/src/test/TestHelper';
import { ViewInfoKeys, ViewInfo, ViewInfoType, ViewOperationData, ViewSettingsDto } from './spreadsheet/view/ViewInfo';
import { EstimateItem } from './spreadsheet/data/EstimateItem';
import { ViewRow } from './spreadsheet/view/ViewRow';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { AttributeComponent } from '../add-estimate-item/attributes/attribute/attribute.component';
import { Estimate } from './spreadsheet/data/Estimate';
import { SpreadsheetComponent } from './spreadsheet.component';
import { PanelToolbarComponent } from './panel-toolbar.component';
import { EstimateInfoComponent } from './estimate-info.component';
import { WbsCreateComponent } from '@hcworkspace/work-breakdown-structures';
import { EstimateWbsComponent } from './estimate-wbs/estimate-wbs/estimate-wbs.component';
import { SharedEstimateService } from '../../services/shared-estimate.service';

describe('EstimateComponent', () => {
  let component: EstimateComponent;
  let fixture: ComponentFixture<EstimateComponent>;

  beforeEach(async(() => {
    const featureToggleData: any = {
      Twine_Estimate: true,
      Twine_CostLib: true,
      Twine_Attribute_Section: true
    };
    const featureFacadeStub = {
      get featureFlagData$() {
        return of(featureToggleData);
      },
      get featureFlagsAcquired$() {
        return of();
      }
    };
    const wbsTypeServiceStub = <any>{
      get() {
        return of([]);
      },
      getWbsTypes() {
        return of([]);
      }
    };
    const wbsServiceStub = <any>{
      get() {
        return of([]);
      }
    };
    const costtypeServiceStub = <any>{
      getAllCostTypes() {
        return of([]);
      }
    };
    const estimateServiceStub = <any>{
      getById(id: string) {
        return of({ id: id });
      },
      update(dto: any) {
        return of(dto);
      }
    };
    const estimateItemServiceStub = <any>{
      // IF return undefined, UI MUST handle it properly
      getById(id: string) {
        return of({ auditList: [] });
      },
      delete(request: any) {
        return of();
      },
      add(item: any) {
        return of(item);
      }
    };
    const unitsFacadeStub = <any>{
      get allUnitOfMeasureAndMetadata$() {
        return of(null);
      },
      loadAllUnitOfMeasureAndMetadata() {},
      clearUnits() {}
    };

    const appConfigFacadeStub = {
      setNavMenuExpand() {}
    };
    const estimateFacadeStub = {
      get allEstimates$() {
        return of(null);
      },
      get seletedEstimate$() {
        return of(undefined);
      },
      get error$() {
        return of(undefined);
      },
      loadAll() {},
      selectEstimate: () => {},
      clearEstimatesState: () => {}
    };
    const estimateItemsFacadeStub = {
      get selectedEstimateItems$() {
        return of([]);
      },
      get error$() {
        return of(undefined);
      },
      selectEstimateItems: () => {},
      clearEstimateItemsState: () => {},
      addEstimateItem: () => {}
    };

    const costtypeFacadeStub = <any>{
      get allCosttypes$() {
        return of([]);
      },
      loadAllCostTypes() {},
      clearCostType() {}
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
      clearSelectedWbsTypes() {},
      clearSystemwbsesState() {},
      loadAllSystemWbses() {},
      selectWbsTypes() {},
      deleteWbsType() {},
      updateWbsType() {}
    };

    const costLibraryServiceStub = <any>{
      getLibraryForSpreadsheet(id: string) {
        return of({ items: undefined });
      }
    };

    const sharedEstimateServiceStub = <any>{
      setEstimate(estimate) {},
      setMepEstimate(mepEstimate) {}
    }

    const costLibrariesFacadeStub = <any>{
      get allCostlibraries$() {
        return of([]);
      },
      get costlibrariesWithCostCenters$() {
        return of([]);
      },
      updateCostLibrary: () => {},
      deleteCostLibrary: () => {},
      loadAll() {},
      costLibrariesWithCostCenters: () => {}
    };

    const wbsItemsFacadeStub = <any>{
      get allWbsItems$() {
        return of([]);
      },
      loadAll: () => {},
      clearWbsItemsState: () => {}
    };

    const appSettingsFacadeStub = <any>{
      get userAppData$() {
        return of({ value: { settings: { Views: new ViewSettingsDto() } } });
      },
      saveUserAppSettings: () => {}
    };

    TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        MatIconModule,
        FormsModule,
        HttpClientModule,
        TwineCommonModule,
        StoreModule.forRoot({}),
        TranslocoTestingModule
      ],
      declarations: [
        EstimateComponent,
        AddEstimateItemComponent,
        TakeoffItemsComponent,
        EstimateClItemRowComponent,
        EstimateWbsItemRowComponent,
        AttributeComponent,
        EstimateWbsItemContainerComponent,
        WjMenu,
        WjContextMenu,
        WjFlexGrid,
        WjFlexGridColumn,
        WjFlexGridCellTemplate,
        ViewManagerComponent,
        ViewPopupComponent,
        GroupSortPanelComponent,
        GroupSortRowComponent,
        SpreadsheetComponent,
        InsertColumnComponent,
        PanelToolbarComponent,
        EstimateInfoComponent,
        WbsCreateComponent,
        EstimateWbsComponent
      ],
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
        { provide: WbsTypeService, useFactory: () => wbsTypeServiceStub },
        { provide: WbsService, useFactory: () => wbsServiceStub },
        { provide: CosttypeService, useFactory: () => costtypeServiceStub },
        { provide: EstimateService, useFactory: () => estimateServiceStub },
        { provide: EstimateItemService, useFactory: () => estimateItemServiceStub },
        { provide: ApplicationSettingsFacade, useFactory: () => appSettingsFacadeStub },
        { provide: FeatureFacade, useFactory: () => featureFacadeStub },
        { provide: UnitsFacade, useFactory: () => unitsFacadeStub },
        { provide: SharedEstimateService, useFactory: () => sharedEstimateServiceStub}
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    TranslocoHelper.translationEstimateFieldsLoader();
    fixture = TestBed.createComponent(EstimateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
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
    estimate.customPayload = '{"projectSize":"3000","unitId":"m2"}';

    const esSvc = TestBed.get(EstimateService);
    const spy4 = spyOn(esSvc, 'getById').and.returnValue(of(estimate));

    let result: any = {};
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

    expect(component.estimate.info).toBeDefined();
    expect(component.estimate.info.projectUnit).toBe('m2');
  });

  it('doProcessAddedEstimateItems', () => {
    let mepEstimateDto = new MEPEstimateDto();
    mepEstimateDto.id = '1';
    mepEstimateDto.name = 'test';
    const esSvc = TestBed.get(EstimateService);
    spyOn(esSvc, 'getById').and.returnValue(of(mepEstimateDto));

    let result: any = {};
    const eiSvc = TestBed.get(EstimateItemService);
    spyOn(eiSvc, 'getById').and.returnValue(of(result));
    const spy = spyOn(eiSvc, 'add').and.returnValue(of());

    component.gotEstimate('1');

    let estimateItems: EstimateItem[] = [new EstimateItem(component.estimate, 'ei1')];

    component.doProcessAddedEstimateItems(estimateItems);

    expect(spy).toHaveBeenCalled();
    //expect(mepEstimateDto.modifiedDate).toBeDefined();
  });

  // Grid has some columns
  // View UTs
  describe('Views', () => {
    it('hide column and edit view', () => {
      expect(component.viewState.getViewInfo()).toBeDefined();

      expect(component.spreadsheet.commandExecuter.queryHideColumn(undefined)).toBeTruthy();
      component.spreadsheet.commandExecuter.executeHideColumn(2);
      expect(component.viewHasBeenEdited).toBeTruthy();
    });

    it('changeView - no change', () => {
      // Setup
      let vi = ViewInfo.create(ViewInfoType.TrimbleSupplied, ViewInfoKeys.Takeoff, ViewInfoKeys.Takeoff);
      component.viewState.setViewInfo(vi);
      component.views = [vi, ViewInfo.create(ViewInfoType.TrimbleSupplied, 'Labor', '2')];

      component.changeView('2');
      fixture.detectChanges();

      expect(component.viewState.getViewInfo().id).toBe(component.views[1].id);
      expect(component.selectedEstimateView).toBe(component.views[1].id);

      expect(component.chipItems.length).toBe(0);
    });

    it('changeView - onPromptSave', () => {
      let helper = new TestHelper(fixture.debugElement);
      expect(component.confirmModal).toBeDefined();
      expect($('#bs-confirm').hasClass('show')).toBeFalsy();

      // Just check if modal can show and hide
      component.onPromptSave('Labor');
      fixture.detectChanges();

      expect($('#bs-confirm').hasClass('show')).toBeTruthy();
      helper.cantHaveIds(['logic-bs-confirm']);
    });

    it('changeView - confirmOk', () => {
      // Setup
      let vi = ViewInfo.create(ViewInfoType.TrimbleSupplied, ViewInfoKeys.Takeoff, ViewInfoKeys.Takeoff);
      component.viewState.setViewInfo(vi);

      component.confirmSaveOk();
      fixture.detectChanges();

      expect($('#view-modal').hasClass('show')).toBeTruthy();
      expect(component.viewPopup.operation).toBe(ViewInfoKeys.SaveAs);
    });

    it('changeView - confirmCancel', () => {
      // Add 1 UV
      component.viewInfoLoader.addViewInfo(ViewInfo.create(ViewInfoType.User, 'My Takeoff', '2'));
      let uv = ViewInfo.create(ViewInfoType.User, 'My Takeoff', '2');
      component.views = [uv];
      component.viewState.setViewInfo(uv);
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
      component.viewState.setViewInfo(ViewInfo.create(ViewInfoType.TrimbleSupplied, 'Labor', '2'));
      component.onViewMenu(ViewInfoKeys.Default);
      expect(component.viewInfoLoader.getDefaultViewId()).toBe('2');
    });
    it(ViewInfoKeys.Save, () => {
      // Add 1 UV
      component.viewInfoLoader.addViewInfo(ViewInfo.create(ViewInfoType.User, 'My Takeoff', '2'));
      let uv = ViewInfo.create(ViewInfoType.User, 'My Takeoff', '2');
      component.views = [uv];
      component.viewState.setViewInfo(uv);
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
      component.viewState.setViewInfo(data.view);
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
      expect(component.viewState.getViewInfo().id).toBe(ViewInfoKeys.Takeoff);
    });

    it(ViewInfoKeys.SaveAs, () => {
      // Add 1 UV
      component.viewInfoLoader.addViewInfo(ViewInfo.create(ViewInfoType.User, 'User1', '1'));
      component.views = [ViewInfo.create(ViewInfoType.User, 'User1', '1')];
      component.viewState.setViewInfo(component.views[0]);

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
      component.viewState.setViewInfo(component.views[0]);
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

      component.canDeactivate();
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
    function setupGrid() {
      let estimate = new MEPEstimateDto();
      estimate.id = '1';
      estimate.name = 'test';

      const esSvc = TestBed.get(EstimateService);
      spyOn(esSvc, 'getById').and.returnValue(of(estimate));

      let result: any = {};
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
      component.spreadsheet.initializeGrid();
      component.gotEstimate('1');
    }

    // TODO: Move to SP when row setup is ready
    it('Delete, copy and paste w/ real rows', () => {
      setupGrid();
      let estimateItems: EstimateItem[] = [];

      const numRows = 3;
      for (let i = 1; i <= numRows; i++) {
        let ei = new EstimateItem(component.estimate, 'ei' + i);
        estimateItems.push(ei);
      }

      // Add 3 rows
      component.transition.addEstimateItems(component.estimate, estimateItems);
      component.transition.refreshGridAfterAddingItems(estimateItems[0].id);
      expect(component.viewState.viewStateRows.rowCount).toBe(3);
      expect(ViewRow.isDummyRow(component.spreadsheet.flexGrid.rows[0])).toBeFalsy();
      expect(ViewRow.isEmptyBottomRow(component.spreadsheet.flexGrid.rows[numRows])).toBeTruthy();

      // Select 1st row
      component.viewState.viewStateRows.selectRows(0, 0);
      expect(component.viewState.grid.getSelectedRows().length).toBe(1);
      expect(component.spreadsheet.rowHeaderBackgroundColor(0)).toBe('#DDDDDD');
      expect(component.spreadsheet.rowHeaderBackgroundColor(1)).toBe('#EEEEEE');

      // Delete 1st row
      expect(component.spreadsheet.commandExecuter.queryClipboardDelete(undefined)).toBeTruthy();
      expect(component.spreadsheet.commandExecuter.executeClipboardDelete()).toBeTruthy();
      expect(ViewRow.isDummyRow(component.spreadsheet.flexGrid.rows[0])).toBeFalsy();
      expect(ViewRow.isEmptyBottomRow(component.spreadsheet.flexGrid.rows[numRows - 1])).toBeTruthy();
      expect(component.viewState.viewStateRows.rowCount).toBe(numRows - 1);

      // Select 2 rows
      component.viewState.viewStateRows.selectRows(0, 1);
      expect(component.spreadsheet.commandExecuter.queryClipboardCopy(undefined)).toBeTruthy();
      expect(component.spreadsheet.commandExecuter.executeClipboardCopy()).toBeTruthy();

      // Then paste them
      expect(component.spreadsheet.commandExecuter.queryClipboardPaste(undefined)).toBeTruthy();
      expect(component.spreadsheet.commandExecuter.executeClipboardPaste()).toBeTruthy();
      expect(component.viewState.viewStateRows.rowCount).toBe(numRows + 1);
    });

    // TODO: Move to SP
    it('Delete cells', () => {
      setupGrid();

      let ei = new EstimateItem(component.estimate, 'ei1');
      ei.code = '10';
      ei.description = 'U210';
      component.transition.addEstimateItems(component.estimate, [ei]);
      component.transition.refreshGridAfterAddingItems(ei.id);

      component.spreadsheet.flexGrid.select(new CellRange(0, 1, 0, 1));
      expect(component.spreadsheet.flexGrid.rows[0].dataItem.description).toBe('U210');

      // Delete description
      expect(component.spreadsheet.commandExecuter.executeClipboardDelete()).toBeTruthy();
      expect(component.spreadsheet.flexGrid.rows[0].dataItem.description).toBe('');
    });
  });

  it('should display add item modal popup', () => {
    const spy1 = spyOn(component.estimateAddItemPopup, 'show');
    component.showEstimateAddItemPopup();
    expect(spy1).toHaveBeenCalled();

    // Requires ids
    let item1 = new AddEstimateTakeOffItem();
    item1.id = 'ei1';
    item1.code = '10:0001';
    // Hide it
    component.estimate = new Estimate('test', 'test');
    const spy2 = spyOn(component.estimateAddItemPopup, 'hide');

    component.hideEstimateAddItemPopup([[item1], ['wt1']], 'ok');
    expect(spy2).toHaveBeenCalled();
  });

  /*it('ngOnInit', () => {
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
  })*/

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

  // Column UTs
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

  // it('get all cost types using facade in ngOninit()', () => {
  //   const costType = new CostTypeDto();
  //   const costTypesFacade = TestBed.get(CosttypesFacade);
  //   const costTypesSpy = spyOnProperty(costTypesFacade, 'allCosttypes$').and.returnValue(of([costType]));
  //   component.ngOnInit();
  //   expect(costTypesSpy).toHaveBeenCalled();
  // })

  // Side panel
  it('onOpenSidePanel', () => {
    const spy = spyOn(component.sidePanel, 'show');
    component.onOpenSidePanel();
    expect(spy).toHaveBeenCalled();

    component.onCloseSidePanel();
  });

  it('onPanelTooblarItem', () => {
    expect(component.panelToolbarItems.length).toBe(3);

    component.estimate = new Estimate('1', 'test');
    component.estimate.info.projectSize = 1000;
    component.estimate.info.projectUnit = 'm2';

    const spy = spyOn(component.sidePanel, 'show');
    component.panelToolbarItems[0].selected = true;
    component.onPanelTooblarItem('estimateInfo');
    fixture.detectChanges();

    expect(spy).toHaveBeenCalled();
    expect(component.selectedPanelToolbarName).toBe('estimateInfo');
    component.onCloseSidePanel();

    component.panelToolbarItems[0].selected = false;
    component.panelToolbarItems[2].selected = true;
    component.onPanelTooblarItem('groupSort');
    fixture.detectChanges();

    expect(component.selectedPanelToolbarName).toBe('groupSort');
    component.onCloseSidePanel();

    // TODO: Est Wbs
  });

  it('should display create panel view mode', () => {
    component.isCreatePanelViewMode = false;
    component.displayCreatePanelView();
    expect(component.isCreatePanelViewMode).toBe(true);
  });

  it('should close side panel', () => {
    component.isCreatePanelViewMode = true;
    component.onCloseSidePanel();
    expect(component.isCreatePanelViewMode).toBe(false);
  });

  /*describe('group/sort', () => {
    // TODO: Group/sort row and chip DnD
    // TODO:  toggleCollapseExpand
  });*/

  // TODO: Grid cell/row header

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});

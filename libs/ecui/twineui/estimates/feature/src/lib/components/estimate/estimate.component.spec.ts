import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { StoreModule, Store } from '@ngrx/store';
import { WjFlexGrid, WjFlexGridColumn, WjFlexGridCellTemplate } from '@grapecity/wijmo.angular2.grid';
import { WjMenu, WjContextMenu } from '@grapecity/wijmo.angular2.input';
import { CellRange, CellType } from '@grapecity/wijmo.grid';
import { Menu } from '@grapecity/wijmo.input';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { of, throwError } from 'rxjs';
import * as $ from 'jquery';
import { MockComponent } from 'ng-mocks';

import { EstimateComponent } from './estimate.component';
// Long path
import {
  AppconfigFacade,
  TwinePersistConfigService,
  FeatureFacade,
  Variable,
  VariableValue,
  Formula,
  FormulaResult
} from '@hcworkspace/ecui/twine-persist';
import {
  SystemwbsesFacade,
  CostLibrariesFacade,
  CostLibraryConfig,
  AssembliesFacade,
  DuplicateImage,
} from '@hcworkspace/ecui/cost-library/data-access';
import { CostLibraryService, ItemDto, CostLibraryAssemblyService, CostLibraryItemService } from '@hcworkspace/ecui/shared/cost-library/data-access';
import {
  UnitService,
  UnitsFacade,
  UnitOfMeasureAndMetadata,
  UnitRepository
} from '@hcworkspace/ecui/units/data-access';
import {
  AddEstimateTakeoffItem,
  EstimateService,
  EstimatesFacade,
  MEPEstimateDto,
  EstimateItemsFacade,
  EstimateTotalsService
} from '@hcworkspace/ecui/estimates/data-access';
import { CosttypesFacade } from '@hcworkspace/ecui/cost-types/data-access';
import { CosttypeService, CostTypeDto } from '@hcworkspace/ecui/shared/cost-types/data-access';
import {
  EstimateItemService,
  MEPAuditViewEstimateItemDto as TakeoffServiceEstimateItemDto,
  EstimateItemHistoryService
} from '@hcworkspace/ecui/estimates/data-access';
import { ApplicationSettingsFacade } from '@hcworkspace/ecui/application-settings';
import { EstimateInfoComponent } from './estimate-info/estimate-info.component';
import { WbsCreateComponent } from '@hcworkspace/ecui/work-breakdown-structures/feature';
import { EstimateWbsComponent } from './estimate-wbs/estimate-wbs/estimate-wbs.component';
import { SharedEstimateService } from '@hcworkspace/ecui/estimates/data-access';
import { ChooseBoxComponent, ChoiceSelected } from '../estimate/choose-box/choose-box.component';
import { ChangeMethod, DataType, ChangeType, RepositoryById } from '@hcworkspace/ecui/utils-common';
import { ProjectViewService } from '@hcworkspace/ecui/projects/data-access';
import {
  WbsService,
  WbsTypeService,
  WbsItemsFacade,
  WbsTypeDto,
  WbsTypeClients,
  WbsDto,
} from '@hcworkspace/ecui/work-breakdown-structures/data-access';
import { TestHelper } from 'libs/ecui/utils-common/src/lib/test/test-helper';
import { FormulaService, FormulaRepository, AssemblyFormulaRepository } from '@hcworkspace/ecui/shared/formulas/data-access';
import { FormulaEngineService } from 'libs/ecui/twineui/formula-engine/data-access/src/lib/services/formula-engine.service';
import { FormulasModule } from '@hcworkspace/ecui/shared/formulas/feature';
import { UnitDto, UnitTypeDto } from '@hcworkspace/ecui/shared/units/data-access';
import { ItemExplorerComponent } from 'libs/ecui/twineui/estimates/feature/src/lib/components/item-explorer/item-explorer.component';
import { Estimate, EstimateItem, CostItem, EstimateItemParentHeader, EstimateItemParentFooter, EstimateItemGroupRow } from '../../..';
import { TotalsPageItem, TotalsPageItemType, MarkupCalcType } from '../../data/totalspageitem';
import { TotalsPageRowItem, TotalsPageRowItemType } from '../../data/totalspagerowitem';
import { TranslocoHelper } from '../../data/WbsItem.spec';
import { 
  MoreKeys, SidePanelComponent, UiCommonModule, ViewConditionInfo, ViewInfo, ViewInfoKeys, ViewInfoOperations, ViewInfoType, ViewOperationData, ViewRow, 
  ViewSettingsDto, ViewSortInfo, ViewState, GroupMode, GroupOverrideDescripOrName, ColumnOperationData, ColumnInfoOperations, 
  TwineSpreadsheetModule, PtbItemNames, EditingViewSortInfo, KeyboardEventKey, ContextMenuCommand, CommandRouter
} from '@hcworkspace/ecui/ui-common';
import { ItemFormItemRowComponent, ItemFormCostRowComponent, ItemFormGrandRowComponent, AddEstimateItemComponent, UserAppDataViewModel } from '@hcworkspace/ecui/shared/components';
import { By } from '@angular/platform-browser';
import { TypeId } from '../../data/TypeId';
import { FormatDatePipe } from 'libs/ecui/utils-common/src/lib/components/pipes/format-date.pipe';
import { WbsHierarchy } from '../../data/WbsHierarchy';
import { WbsType } from '../../data/WbsType';
import { WbsItem } from "../../data/WbsItem";
import { WbsItemFlags } from "../../data/WbsItemFlags"
import { EstimateItemHistoryServiceStub } from '../../../../../data-access/src/lib/services/estimate-item-history.service.spec';
import { WbsServiceStub } from 'libs/ecui/twineui/work-breakdown-structures/data-access/src/lib/services/wbs.service.spec';
import { TrackableChangeDto } from 'libs/ecui/twineui/estimates/data-access/src/lib/models/dto/trackable-change-dto';

describe('EstimateComponent', () => {
  let component: EstimateComponent;
  let fixture: ComponentFixture<EstimateComponent>;
  
  const unitTypeDto = new UnitTypeDto('1', 'unitTypeName');
  const unitDto = new UnitDto();
  unitDto.code = 'unitCode';
  unitDto.name = 'unitName';
  unitDto.unitTypeId = '1';

  const meter = new UnitDto();
  meter.code = 'm';
  meter.name = 'Meter';
  const feet = new UnitDto();
  feet.code = 'ft';
  feet.name = 'Feet';

  const repositoryByKeyForUnits = UnitRepository.loadFromUnitsAndTypes([unitDto, meter, feet], [unitTypeDto], 'Number');

  const assemblyServiceStub = <any>{
    getAssemblies: () => of([])
  };

  const assemblyRepositoryStub = <any>{
    getFormulas: () => of([]),
    getAssemblyFormulaById: () => of(),
    getAssemblyMemberFormulaById: (hdrId: string, mbrId: string) => of(),
    reset() {}
  };

  const formulaServiceStub = <any>{
    getFormulas() {
      return of([]);
    },

    //add(item: any) { return of(item); },
    //delete(id: string) { return of(true); }
  };

  const formulaRepositoryStub = <any>{
    getFormulas() {
      return of([]);
    },
    getById() {
      return of();
    }
  };

  const formulaEngineServiceStub = <any>{
    evaluateFormula() {
      return of([]);
    },
    evaluateFormulas() {
      return of([]);
    },
    validateFormula() {
      return of([]);
    },
    validateFormulas() {
      return of([]);
    },
    getHealth() {
      const health = {version: "0.0"};      
      return of(health);
    },
    getUnitOfMeasures: () => of([])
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

  const sharedEstimateServiceStub = <any>{
    setEstimate(estimate) {},
    setMepEstimate(mepEstimate) {},
    setMepEstimates(dtos){},
    selectEstimate(id) {},
    updateEstimateName(id, name){},
    get sharedEstimate$() {
      return of([]);
    },
    get mepEstimate$() {
      return of([]);
    },
    get selectedEstimateId$() {
      return of();
    }
  };  

  beforeEach(waitForAsync(() => {
    const featureToggleData: any = {
      Twine_Estimate: true,
      Twine_CostLib: true,
      Twine_WIP: true
    };
    const featureFacadeStub = {
      get featureFlagData$() {
        return of(featureToggleData);
      },
      get featureFlagsAcquired$() {
        return of(true);
      }
    };
    
    const unitServiceStub = <any>{
      getUnits() {
        return of([]);
      },
      resetKafkaListeners() {
          return of(true);
      },
      getHealth() {
          const health = {version: "0.0"};
          return of(health);
      },

      getUnitsMetaData() {
        const data = new UnitOfMeasureAndMetadata();
        data.uom = [];
        data.unitType = [];
        data.unitSystem = [];
        return of(data);
      }
    };

    const wbsTypeServiceStub = <any>{
      get() {
        return of([]);
      },
      getWbsTypes() {
        return of([]);
      },
      getWbsTypesByRootWorkBreakDownTypeId(id: string) {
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
      },
      batchadd(item: any) {
        return of(item);
      },
      batchdelete(request: any) {
        return of(true);
      },
      addEstimateItem(value: string[]) { return of([]) },
      getByEstimateId(id: string) {
        return of({ estimateItem: [] });
      },
    };
    const projectViewServiceStub = <any>{
      getForProject(id: string) {
        return of([]);
      }
    };
    const unitsFacadeStub = <any>{
      get allUnitOfMeasureAndMetadata$() {
        return of(null);
      },
      loadAllUnitOfMeasureAndMetadata() {},
      clearUnits() {}
    };
    const unitRepositoryStub = <any>{
      // loadFromUnitsAndTypes: () => {
      //   return new RepositoryByKey<UnitWithCode>("code");
      // },

      getRepositoryByKey: () => {
        return repositoryByKeyForUnits;
      },

      getUnits: () => {
        return of([]);
      }
    };
    const appConfigFacadeStub = {
      setNavMenuExpand() {}
    };
    const authFacadeStub = {
      get sessionToken$() { return of({uuid: '1', userName: 'Jane Doe'}); }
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
        return of('1');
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
      updateWbsType() {},
      clearDeletedWbsType() {}
    };

    const costLibraryServiceStub = <any>{
      getLibraryForSpreadsheet(id: string) {
        return of({ items: undefined });
      }
    };

    const costLibraryItemServiceStub = <any> {
      duplicateImage(items: DuplicateImage) {
        return of({ items: undefined });
      }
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
    const estimateTotalsServiceStub = <any>{
      getEstimateTotalsByEstimateId(estimateId: string) {
        return of([]);
      },
      createEstimateTotals() {
        return of([]);
      },
      deleteEstimateTotalsById(id: string) { return of(); },
      updateEstimateTotalsById(item: any) { return of(true); }
    };
    const assembliesFacadeStub = <any>{
      get allAssemblies$() {
        return of([]);
      },
      loadAllAssemblies: (value: any) => {}
    };
    TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        MatIconModule,
        FormsModule,
        HttpClientModule,
        UiCommonModule,
        TwineSpreadsheetModule,
        StoreModule.forRoot({}),
        TranslocoTestingModule,
        FormulasModule
      ],
      declarations: [
        FormatDatePipe,
        EstimateComponent,
        WjMenu,
        WjContextMenu,
        WjFlexGrid,
        WjFlexGridColumn,
        WjFlexGridCellTemplate,
        EstimateInfoComponent,
        WbsCreateComponent,
        EstimateWbsComponent,
        ChooseBoxComponent,
        ItemExplorerComponent,
        ItemFormItemRowComponent,
        ItemFormCostRowComponent,
        ItemFormGrandRowComponent,
        MockComponent(AddEstimateItemComponent),
      ],
      providers: [
        { provide: Store },
        {
          provide: SystemwbsesFacade,
          useFactory: () => systemWbsesFacadeStub
        },
        { provide: CostLibrariesFacade, useFactory: {} },
        { provide: TwinePersistConfigService, useValue: {} },
        { provide: CostLibraryConfig, useValue: {} },
        { provide: AppconfigFacade, useFactory: () => appConfigFacadeStub },
        { provide: CosttypesFacade, useFactory: () => costtypeFacadeStub },
        { provide: EstimatesFacade, useFactory: () => estimateFacadeStub },
        { provide: EstimateItemsFacade, useFactory: () => estimateItemsFacadeStub },
        { provide: CostLibrariesFacade, useFactory: () => costLibrariesFacadeStub },
        { provide: CostLibraryService, useFactory: () => costLibraryServiceStub },
        { provide: WbsItemsFacade, useFactory: () => wbsItemsFacadeStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: UnitService, useFactory: () => unitServiceStub },
        { provide: WbsTypeService, useFactory: () => wbsTypeServiceStub },
        WbsServiceStub.provide(),
        { provide: CosttypeService, useFactory: () => costtypeServiceStub },
        { provide: EstimateService, useFactory: () => estimateServiceStub },
        { provide: EstimateItemService, useFactory: () => estimateItemServiceStub },
        { provide: ProjectViewService, useFactory: () => projectViewServiceStub },
        { provide: ApplicationSettingsFacade, useFactory: () => appSettingsFacadeStub },
        { provide: FeatureFacade, useFactory: () => featureFacadeStub },
        { provide: UnitsFacade, useFactory: () => unitsFacadeStub },
        { provide: UnitRepository, useFactory: () => unitRepositoryStub },
        { provide: SharedEstimateService, useFactory: () => sharedEstimateServiceStub },
        { provide: FormulaService, useFactory: () => formulaServiceStub },
        { provide: FormulaRepository, useFactory: () => formulaRepositoryStub },
        { provide: CostLibraryAssemblyService, useFactory: () => assemblyServiceStub },
        { provide: AssemblyFormulaRepository, useFactory: () => assemblyRepositoryStub },
        { provide: FormulaEngineService, useFactory: () => formulaEngineServiceStub },
        { provide: EstimateTotalsService, useFactory: () => estimateTotalsServiceStub },
        { provide: ActivatedRoute, useValue: { params: of({ projectId: '1' }) } },
        { provide: AssembliesFacade, useFactory: () => assembliesFacadeStub },
        { provide: CostLibraryItemService, useFactory: () => costLibraryItemServiceStub },
        { provide: SystemwbsesFacade, useFactory: () => systemWbsesFacadeStub },
        EstimateItemHistoryServiceStub.provide()
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    TranslocoHelper.translationEstimateFieldsLoader();
    fixture = TestBed.createComponent(EstimateComponent);
    component = fixture.componentInstance;
    const estimate = new Estimate('', '');

    const estimateItem = new EstimateItem(estimate, '1');
    estimateItem.estimate.units = repositoryByKeyForUnits;
    const viewState = TestBed.inject(ViewState);
    spyOn(viewState, 'getActiveViewRec').and.returnValue(estimateItem);

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(component.editEstimateDialogStyle).toBeTruthy();
    expect(component.chooseModalStyle).toBeTruthy();
    expect(component.estimateIsBatchAdding).toBeFalsy();
    component.onFocus(undefined);
  });

  it('initialize', () => {
    component.viewInfoLoader.setDefaultViewId('none');
    component.initialize();
    expect(component.selectedEstimateView).toBe(ViewInfoKeys.Takeoff);
    expect(component.views.length).toBe(9);
    expect(component.views.filter(v => v.type === ViewInfoType.TrimbleSupplied).length).toBe(9);
    expect(component.views[0].id).toBe(ViewInfoKeys.Takeoff);
    expect(component.views[0].type).toBe(ViewInfoType.TrimbleSupplied);

    component.mepEst = new MEPEstimateDto();
    component.mepEst.projectId = '1';
    component.initialize();
    expect(component.estimate).toBeDefined();

    spyOn(component.viewInfoLoader.projectViewService, 'getForProject').and.returnValue(throwError('error'));
    component.initialize();

    expect(component.changeHelper.groups).toBeDefined();
  });

  it('gotEstimate', () => {
    const ctMat = new CostTypeDto();
    ctMat.name = 'Material';
    ctMat.code = 'Material';
    ctMat.id = '1';

    const ctSvc = TestBed.inject(CosttypeService);
    const spy1 = spyOn(ctSvc, 'getAllCostTypes').and.returnValue(of([ctMat]));

    const wtSrv = TestBed.inject(WbsTypeService);
    const spy2 = spyOn(wtSrv, 'get').and.returnValue(of([]));

    const wiSvc = TestBed.inject(WbsService);
    const spy3 = spyOn(wiSvc, 'get').and.returnValue(of([]));

    const estimate = new MEPEstimateDto();
    estimate.id = '1';
    estimate.name = 'test';
    estimate.createdDate = new Date();
    estimate.modifiedDate = null;
    estimate.customPayload = '{"projectSize":"3000","unitId":"m2"}';

    const esSvc = TestBed.inject(EstimateService);
    const spy4 = spyOn(esSvc, 'getById').and.returnValue(of(estimate));

    const ci1 = new CostItem(estimate.id, '1');

    const item = new EstimateItem(estimate.id,'1');
    item.costs= {};
   item.costs[ctMat.code] = ci1;
   // For bad item
   //JSON.stringify('itemDescription');

   let result: EstimateItem[] = [];
   result = new Array<EstimateItem>();
   result.push(item);

   const eiSvc = TestBed.inject(EstimateItemService);
   const spy5 = spyOn(eiSvc, 'getByEstimateId').and.returnValue(of(result));


    component.gotEstimate(estimate.id);

    expect(spy1).toHaveBeenCalled();
    expect(spy2).toHaveBeenCalled();
    expect(spy3).toHaveBeenCalled();
    expect(spy4).toHaveBeenCalled();
    expect(spy5).toHaveBeenCalled();

    expect(component.estimateIsLoading).toBeFalsy();
    expect(component.estimate).toBeDefined();
    expect(component.estimate.id).toBe(estimate.id);
    expect(component.estimate.name).toBe('test');

    expect(component.estimate.info).toBeDefined();
    expect(component.estimate.info.projectUnit).toBe('m2');
  });

  it('doProcessAddedEstimateItems', () => {
    component.doProcessAddedEstimateItems([]);

    const mepEstimateDto = new MEPEstimateDto();
    mepEstimateDto.id = '1';
    mepEstimateDto.name = 'test';
    const esSvc = TestBed.inject(EstimateService);
    spyOn(esSvc, 'getById').and.returnValue(of(mepEstimateDto));

    const result: any = {};
    const eiSvc = TestBed.inject(EstimateItemService);
    spyOn(eiSvc, 'getByEstimateId').and.returnValue(of(result));
    const spy = spyOn(eiSvc, 'batchadd').and.returnValue(of());

    component.gotEstimate('1');

    const estimateItems: EstimateItem[] = [new EstimateItem(component.estimate, 'ei1')];

    component.doProcessAddedEstimateItems(estimateItems);

    expect(spy).not.toHaveBeenCalled();
    //expect(mepEstimateDto.modifiedDate).toBeDefined();

    estimateItems[0].assemblyHeaderId = '1';
    estimateItems[0].childItems.push(new EstimateItem(component.estimate, 'test'));
    const itemService = TestBed.inject(CostLibraryItemService);
    const itemServiceSpy = spyOn(itemService, 'duplicateImage');
    const itemSpy = itemServiceSpy.and.returnValue(of([{id:estimateItems[0].id, exisitingImageId:estimateItems[0].imageId, imageName: estimateItems[0].imageName, newImageId: "456"}]))
    component.doProcessAddedEstimateItems(estimateItems);
    expect(itemSpy).not.toHaveBeenCalled();


    estimateItems[0].imageId="123";
    estimateItems[0].imageName = "Image1";
    estimateItems[0].assemblyHeaderId = undefined;
    component.doProcessAddedEstimateItems(estimateItems);
    expect(itemSpy).toHaveBeenCalled();

    const errorSpy = itemServiceSpy.and.returnValue(throwError('error'));
    component.doProcessAddedEstimateItems(estimateItems);
    expect(errorSpy).toHaveBeenCalled();
    
    // Coverage for undo/redo
    component.onToolbarButton('undo');
    fixture.detectChanges();
    component.onToolbarButton('redo');
  });

  // Grid has some columns and component has some views
  // View UTs
  describe('Views', () => {
    it('edit column header and format', () => {
      const vi = component.viewState.getViewInfo();
      expect(vi).toBeDefined();
      expect(component.viewTypeIsEstimateItem).toBeTruthy();

      if (!vi.conditions.length) {
        vi.conditions = [new ViewConditionInfo(TypeId.EstimateItem, 'code', 'Code', DataType.String)];
      }
      component.chipHelper.resetConditions();

      component.viewState.showColumnLabelModal(0);
      expect(component.spreadsheet.columnModalStyle).toBeDefined();

      const view = ViewInfo.create(ViewInfoType.TrimbleSupplied, ViewInfoKeys.Takeoff, ViewInfoKeys.Takeoff);
      let data = new ColumnOperationData(ColumnInfoOperations.EditColumnLabel, view.columns[0], 0);
      component.spreadsheet.closeColumnModal(data);

      component.viewState.showColumnFormatModal(1);

      data = new ColumnOperationData(ColumnInfoOperations.EditColumnFormat, view.columns[0], 0);
      component.spreadsheet.closeColumnModal(data);

      component.viewState.setViewInfo(component.views.find(v => v.id === ViewInfoKeys.TotalsPage));
      expect(component.viewTypeIsTotalsPageItem).toBeTruthy();
    });

    it('hide column and edit view', () => {
      expect(component.viewState.getViewInfo()).toBeDefined();

      expect(component.spreadsheet.columnCommandExecuter.queryHideColumn(undefined)).toBeTruthy();
      component.spreadsheet.columnCommandExecuter.executeHideColumn(2);
      expect(component.viewHasBeenEdited).toBeTruthy();
    });

    it('changeView - chips', () => {
      const vi = ViewInfo.create(ViewInfoType.TrimbleSupplied, ViewInfoKeys.Takeoff, ViewInfoKeys.Takeoff);
      vi.sorts = [
        new ViewSortInfo(EstimateItem.typeId, 'code', 'Code', DataType.String),
        new ViewSortInfo(EstimateItem.typeId, 'description', 'Description', DataType.String)
      ];
      vi.conditions = [
        new ViewConditionInfo(EstimateItem.typeId, 'code', 'Code', DataType.String),
        new ViewConditionInfo(EstimateItem.typeId, 'description', 'Description', DataType.String)
      ];
      component.viewState.setViewInfo(vi);
      component.views = [vi];

      component.changeView(ViewInfoKeys.Takeoff);
      fixture.detectChanges();

      expect(component.viewState.getViewInfo().id).toBe(component.views[0].id);
      expect(component.selectedEstimateView).toBe(component.views[0].id);

      expect(component.chipHelper.chipItems.length).toBe(2);
      expect(component.chipHelper.chipItemsFilter.length).toBe(2);

      component.chipHelper.onRemoveChip(component.chipHelper.chipItems[0]);
      component.chipHelper.onRemoveChipFilter(component.chipHelper.chipItemsFilter[0]);

      expect(component.chipHelper.chipItems.length).toBe(1);
      expect(component.chipHelper.chipItemsFilter.length).toBe(1);
    });

    it('changeView - no change', () => {
      // Setup
      const vi = ViewInfo.create(ViewInfoType.TrimbleSupplied, ViewInfoKeys.Takeoff, ViewInfoKeys.Takeoff);
      vi.key = vi.id;
      component.viewState.setViewInfo(vi);
      component.views = [vi, ViewInfo.create(ViewInfoType.TrimbleSupplied, 'Labor', '2')];

      component.changeView('2');
      fixture.detectChanges();

      expect(component.viewState.getViewInfo().id).toBe(component.views[1].id);
      expect(component.selectedEstimateView).toBe(component.views[1].id);
      expect(component.chipHelper.chipItems.length).toBe(0);

      component.panelToolbarHelper.panelToolbarItemTakeoffCalc.selected = true;
      component.changeView(ViewInfoKeys.Takeoff);
    });

    it('changeView - onPromptSave', () => {
      const helper = new TestHelper(fixture.debugElement);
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
      const vi = ViewInfo.create(ViewInfoType.TrimbleSupplied, ViewInfoKeys.Takeoff, ViewInfoKeys.Takeoff);
      component.viewState.setViewInfo(vi);

      component.confirmSaveOk();
      fixture.detectChanges();

      expect($('#view-modal').hasClass('show')).toBeTruthy();
      expect(component.viewPopup.operation).toBe(ViewInfoOperations.SaveAs);
    });

    it('changeView - confirmCancel', () => {
      // Add 1 UV
      component.viewInfoLoader.addViewInfo(ViewInfo.create(ViewInfoType.User, 'My Takeoff', '2'));
      const uv = ViewInfo.create(ViewInfoType.User, 'My Takeoff', '2');
      component.views = [uv];
      component.viewState.setViewInfo(uv);
      uv.changedByUser = true;

      component.confirmSaveCancel();
      expect(component.views[0].changedByUser).toBeFalsy();
    });

    it('changeView - group/sort', () => {
      const fieldName = 'wbsItemsByCode.UniFormat_3#UniFormat';
      const vsi = new ViewSortInfo(EstimateItem.typeId, fieldName + '.code', 'UniFormat: UniFormat 3 Code', DataType.String, GroupMode.HeadTotals);
      vsi.groupHeadDescripOrName = new GroupOverrideDescripOrName('description', DataType.String, "{{" + fieldName + ".code}} - {{" + fieldName + ".name}}", '(Unassigned)', fieldName);
      const vi = ViewInfo.create(ViewInfoType.TrimbleSupplied, 'Labor', '2');
      vi.sorts = [ vsi ];

      component.viewState.setViewInfo(vi);
      component.views = [vi];

      component.changeView('2');
      expect(vi).toBeDefined();
    });
  });

  describe('onViewMenu', () => {
    it('common', () => {
      expect(component.viewMenuResult).toBeUndefined();
      expect(component.viewModalStyle).toBeDefined();
      expect(component.viewModal).toBeDefined();
      expect(component.viewPopup).toBeDefined();
    });

    it(ViewInfoOperations.SaveAs, () => {
      expect($('#view-modal').hasClass('show')).toBeFalsy();

      // Just check if modal can show and hide; w/o proper setup, view state has view named empty
      component.onViewMenu(ViewInfoOperations.SaveAs);
      expect($('#view-modal').hasClass('show')).toBeTruthy();

      component.viewState.getViewInfo().changedByUser = true;
      component.closeViewModal(undefined);
      expect($('#view-modal').hasClass('show')).toBeFalsy();
    });
    it(ViewInfoOperations.Rename, () => {
      component.onViewMenu(ViewInfoOperations.Rename);
      expect($('#view-modal').hasClass('show')).toBeTruthy();
    });
    it(ViewInfoOperations.Default, () => {
      expect(component.viewInfoLoader.getDefaultViewId()).toBe(ViewInfoKeys.Takeoff);
      component.viewState.setViewInfo(ViewInfo.create(ViewInfoType.TrimbleSupplied, 'Labor', '2'));
      component.onViewMenu(ViewInfoOperations.Default);
      expect(component.viewInfoLoader.getDefaultViewId()).toBe('2');
    });
    it(ViewInfoOperations.Save, () => {
      // Add 1 UV
      component.viewInfoLoader.addViewInfo(ViewInfo.create(ViewInfoType.User, 'My Takeoff', '2'));
      const uv = ViewInfo.create(ViewInfoType.User, 'My Takeoff', '2');
      component.views = [uv];
      component.viewState.setViewInfo(uv);
      uv.changedByUser = true;

      component.onViewMenu(ViewInfoOperations.Save);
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
      const data = new ViewOperationData(MoreKeys.Duplicate);
      data.view = ViewInfo.create(ViewInfoType.TrimbleSupplied, ViewInfoKeys.Takeoff, ViewInfoKeys.Takeoff);
      data.clone = ViewInfo.create(ViewInfoType.User, 'My Takeoff', '2');
      spyOn(component.snackbarService.onShow, 'emit');

      component.closeViewModal(data);
      expect(component.viewMenuResult).toBeDefined();
      expect(component.snackbarService.onShow.emit).toHaveBeenCalled();
    });

    it(ViewInfoOperations.Rename, () => {
      // Add 1 UV
      component.viewInfoLoader.addViewInfo(ViewInfo.create(ViewInfoType.User, 'User1', '1'));

      const data = new ViewOperationData(ViewInfoOperations.Rename);
      data.view = ViewInfo.create(ViewInfoType.User, 'User1', '1');
      component.viewState.setViewInfo(data.view);
      spyOn(component.snackbarService.onShow, 'emit');
      component.onPromptSave('Labor');

      component.closeViewModal(data);
      expect(component.viewMenuResult).toBeDefined();
      expect(component.snackbarService.onShow.emit).toHaveBeenCalled();
    });

    it(MoreKeys.Delete, () => {
      const data = new ViewOperationData(MoreKeys.Delete);
      data.view = ViewInfo.create(ViewInfoType.User, 'My Takeoff', '2');
      data.clone = ViewInfo.create(ViewInfoType.User, 'My Takeoff', '2');
      component.views = [ViewInfo.create(ViewInfoType.TrimbleSupplied, ViewInfoKeys.Takeoff, ViewInfoKeys.Takeoff)];
      spyOn(component.snackbarService.onShow, 'emit');
      component.changeView(ViewInfoKeys.Takeoff);
      component.confirmSaveCancel();

      component.views = [ViewInfo.create(ViewInfoType.TrimbleSupplied, ViewInfoKeys.Takeoff, ViewInfoKeys.Takeoff)];
      component.closeViewModal(data);
      expect(component.viewMenuResult).toBeDefined();
      expect(component.snackbarService.onShow.emit).toHaveBeenCalled();
      expect(component.selectedEstimateView).toBe(ViewInfoKeys.Takeoff);
      expect(component.viewState.getViewInfo().id).toBe(ViewInfoKeys.Takeoff);
    });

    it(ViewInfoOperations.SaveAs, () => {
      // Add 1 UV
      component.viewInfoLoader.addViewInfo(ViewInfo.create(ViewInfoType.User, 'User1', '1'));
      component.views = [ViewInfo.create(ViewInfoType.User, 'User1', '1')];
      component.viewState.setViewInfo(component.views[0]);

      let data = new ViewOperationData(ViewInfoOperations.SaveAs);
      data.view = component.views[0];
      data.view.changedByUser = true;
      data.clone = ViewInfo.create(ViewInfoType.User, 'User2', '2');

      component.closeViewModal(data);
      // TODO: Fix it
      //expect(component.selectedEstimateView).toBe('2');
      expect(component.views[0].changedByUser).toBeFalsy();

      // Save it again
      data = new ViewOperationData(ViewInfoOperations.SaveAs);
      data.view = component.views[0];
      data.view.changedByUser = true;
      data.clone = component.views[0];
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
      component.onPromptSave('save');
      component.closeViewModal(undefined);

      component.views[0].changedByUser = true;
      component.canDeactivate();
      component.closeViewModal(undefined);

      fixture.detectChanges();
      expect(component.views[0].changedByUser).toBeFalsy();
    });
  });

  function setupGrid() {
    const estimate = new MEPEstimateDto();
    estimate.id = '1';
    estimate.name = 'test';

    const esSvc = TestBed.inject(EstimateService);
    spyOn(esSvc, 'getById').and.returnValue(of(estimate));
    let result: EstimateItem[] = [];
    //result.auditList = new Array<TakeoffServiceEstimateItemDto>();
    result = new Array<EstimateItem>();
    const eiSvc = TestBed.inject(EstimateItemService);
    spyOn(eiSvc, 'getByEstimateId').and.returnValue(of(result));

    // Haven't figured out the right way. Now deleting an EI will give you strange "addNewItem Result"!
    const adds = [];
    const temp1 = [{} as any];
    eiSvc.add(temp1[0]).subscribe(result => {
      adds.push(result);
    });

    const deletes = [];
    const temp2 = [{} as any];
    eiSvc.delete(temp2[0]).subscribe(result => {
      deletes.push(result);
    });

    // REQUIRED or VS will have null grid wrapper
    component.spreadsheet.initializeGrid();
    component.gotEstimate('1');
  }

  function setupRows(numRows: number) {
    const estimateItems: EstimateItem[] = [];

    for (let i = 1; i <= numRows; i++) {
      const ei = new EstimateItem(component.estimate, 'ei' + i);
      estimateItems.push(ei);
    }

    // Add rows
    component.transition.addEstimateItems(component.estimate, estimateItems);
    component.transition.refreshGridAfterAddingItems(estimateItems[0].id);
  }
  
  it('Can set WBS panel toolbar item', () => {
    const router = TestBed.inject(Router);
    spyOnProperty(router, 'url').and.returnValue('/estimates/1/wbs');
    
    setupGrid();
    const item = component.panelToolbarHelper.items.firstOrDefault(it => it.selected);
    expect(item).toBeDefined();
    expect(item.name).toBe(PtbItemNames.estimateWbs);
  });

  it('Can parse estimate ID from project router', () => {
    const router = TestBed.inject(Router);
    spyOnProperty(router, 'url').and.returnValue('/projects/1/estimates/2/wbs');

    const eid = component.parseEstimateIdFromRouter();
    expect(eid).toBe('2');
    expect(component.estimatesUrl).toBe('/projects/1/estimates');
  });

  // Test coverage for now; testing row CRUD is more like integration test, w/ various underlying parts, all leading to the GRID!
  describe('Row management', () => {
    // TODO: Move to SP when row setup is ready
    it('Delete, copy and paste w/ real rows', () => {
      component.viewState.doSyncViewChange = true;
      setupGrid();
      // Can't paste yet
      expect(component.queryClipboardPaste()).toBeFalsy();

      const numRows = 3;
      setupRows(numRows);

      expect(component.viewState.viewStateRows.rowCount).toBe(numRows);
      expect(ViewRow.isDummyRow(component.spreadsheet.flexGrid.rows[0])).toBeFalsy();
      expect(ViewRow.isEmptyBottomRow(component.spreadsheet.flexGrid.rows[numRows])).toBeTruthy();

      // Select 1st row
      component.viewState.setSelectionToRow(0);
      expect(component.viewState.grid.getSelectedRows().length).toBe(1);
      expect(component.spreadsheet.rowHeaderBackgroundColor(0)).toBe('#DDDDDD');
      expect(component.spreadsheet.rowHeaderBackgroundColor(1)).toBe('#EEEEEE');

      // Delete 1st row
      expect(component.queryDelete()).toBeTruthy();
      expect(component.executeDelete()).toBeTruthy();
      expect(ViewRow.isDummyRow(component.spreadsheet.flexGrid.rows[0])).toBeFalsy();
      expect(ViewRow.isEmptyBottomRow(component.spreadsheet.flexGrid.rows[numRows - 1])).toBeTruthy();
      expect(component.viewState.viewStateRows.rowCount).toBe(numRows - 1);

      // Select 2 rows
      component.viewState.setSelectionToRows(0, 1);
      expect(component.queryClipboardCopy()).toBeTruthy();
      expect(component.executeClipboardCopy()).toBeTruthy();

      // Then paste them
      expect(component.queryClipboardPaste()).toBeTruthy();
      expect(component.executeClipboardPaste()).toBeTruthy();
      expect(component.viewState.viewStateRows.rowCount).toBe(numRows + 1);

      // Select 2 rows
      component.viewState.setSelectionToRows(0, 1);
      
      //expect(component.queryClipboardCut()).toBeTruthy();
      expect(component.executeClipboardCut()).toBeTruthy();
      expect(component.clipboard.containsRowData).toBeTruthy();
      expect(component.clipboard.rowEntries.length).toBe(2);
      expect(component.viewState.viewStateRows.rowCount).toBe(numRows - 1);

      // Then paste them
      expect(component.queryClipboardPaste()).toBeTruthy();
      expect(component.executeClipboardPaste()).toBeTruthy();

      expect(component.viewState.viewStateRows.rowCount).toBe(numRows + 1);

      // Cover for else path of queryXXX w/ selected column
      component.viewState.grid.setSelectionToColumn(0);
      component.queryClipboardCut();
      const kbo = {key: 'X', preventDefault: () => {}};
      component.gridCommandKeyPressed(kbo as KeyboardEvent);

      component.queryClipboardCopy();
      kbo.key = 'C';
      component.gridCommandKeyPressed(kbo as KeyboardEvent);

      kbo.key = 'V';
      component.gridCommandKeyPressed(kbo as KeyboardEvent);

      component.queryDelete();
      kbo.key = KeyboardEventKey.Delete;
      component.gridCommandKeyPressed(kbo as KeyboardEvent);

      kbo.key = 'D';
      component.gridCommandKeyPressed(kbo as KeyboardEvent);
      kbo.key = 'Z';
      component.gridCommandKeyPressed(kbo as KeyboardEvent);
      kbo.key = 'Y';
      component.gridCommandKeyPressed(kbo as KeyboardEvent);
      kbo.key = KeyboardEventKey.F2;
      component.gridCommandKeyPressed(kbo as KeyboardEvent);

      component.gridClipboardChanged();
    });

    // TODO: Move to SP?
    it('Delete cells', () => {
      setupGrid();

      const ei = new EstimateItem(component.estimate, 'ei1');
      ei.code = '10';
      ei.description = 'U210';
      component.transition.addEstimateItems(component.estimate, [ei]);
      component.transition.refreshGridAfterAddingItems(ei.id);

      const table = component.viewState.getViewTable();
      const row = table.getRowByIndex(0);
      expect(row.dataItem.description).toBe('U210');
      //select second column (description)
      component.viewState.setSelectionToCell(0, 1); //.flexGrid.select(new CellRange(0, 1, 0, 1));
      const selection = component.viewState.getSelection();
      expect(selection.isSingleCell && selection.ranges[0].row1 === 0).toBeTruthy();
      expect(selection.isSingleCell && selection.ranges[0].column1 === 1).toBeTruthy();

      // Delete description
      expect(component.executeDelete()).toBeTruthy();

      // TODO Fix
      //expect(ei.description).toBe('');
    });

    it('Copy and paste cell', () => {
      setupGrid();

      const ei = new EstimateItem(component.estimate, 'ei1');
      ei.code = '10';
      ei.description = 'U210';
      component.transition.addEstimateItems(component.estimate, [ei]);
      component.transition.refreshGridAfterAddingItems(ei.id);

      // Select and copy 1 cell (description)
      component.viewState.setSelectionToCell(0, 1);
      expect(component.queryClipboardCopy()).toBeTruthy();
      expect(component.executeClipboardCopy()).toBeTruthy();

      // And paste itself
      expect(component.queryClipboardPaste()).toBeTruthy();
      expect(component.executeClipboardPaste()).toBeTruthy();

      // Select and cut 1 cell (description)
      component.viewState.setSelectionToCell(0, 1);
      expect(component.queryClipboardCut()).toBeTruthy();
      expect(component.executeClipboardCut()).toBeTruthy();

      // And paste itself
      expect(component.queryClipboardPaste()).toBeTruthy();
      expect(component.executeClipboardPaste()).toBeTruthy();
    });

    function addAssembly(): number {
      const estimateItems: EstimateItem[] = [];

      // Add 1 assembly w/ 2 members
      const header = new EstimateItemParentHeader(component.estimate, '1');
      header.assemblyHeaderId = header.id;
      header.description = 'Assembly';
      estimateItems.push(header);

      let member = new EstimateItem(component.estimate, '2');
      member.assemblyMemberId = member.id;
      member.assemblyHeaderId = header.assemblyHeaderId;
      member.parentItemId = header.id;
      member.description = 'Member 1';
      estimateItems.push(member);

      member = new EstimateItem(component.estimate, '3');
      member.assemblyMemberId = member.id;
      member.assemblyHeaderId = header.assemblyHeaderId;
      member.parentItemId = header.id;
      member.description = 'Member 2';
      estimateItems.push(member);

      member = new EstimateItem(component.estimate, '4');
      member.assemblyMemberId = member.id;
      member.assemblyHeaderId = header.assemblyHeaderId;
      member.parentItemId = header.id;
      member.description = 'Member 3';
      estimateItems.push(member);

      const footer = new EstimateItemParentFooter(component.estimate, '5');
      header.estimateItemParentFooter = footer;
      footer.assemblyHeaderId = header.assemblyHeaderId;
      estimateItems.push(footer);

      component.transition.addEstimateItems(component.estimate, estimateItems);
      component.transition.refreshGridAfterAddingItems(estimateItems[0].id);
      expect(component.viewState.viewStateRows.rowCount).toBe(5);

      return estimateItems.length;
    }

    it('Copy and paste 1 assembly member row', () => {
      setupGrid();
      const numRows = addAssembly();
      console.log("conditions:" + JSON.stringify(component.viewState.conditions));
      // Select and copy 1st member row
      component.viewState.setSelectionToRow(1);
      expect(component.queryClipboardCopy()).toBeTruthy();
      expect(component.executeClipboardCopy()).toBeTruthy();

      // And paste it
      expect(component.executeClipboardPaste()).toBeTruthy();
      expect(component.viewState.viewStateRows.rowCount).toBe(numRows + 1);
    });

    it('Copy and paste assembly header row', () => {
      setupGrid();
      const numRows = addAssembly();

      // Select and copy 1 member row
      component.viewState.setSelectionToRow(0);
      expect(component.queryClipboardCopy()).toBeTruthy();
      expect(component.executeClipboardCopy()).toBeTruthy();

      // And paste it
      expect(component.executeClipboardPaste()).toBeTruthy();
      expect(component.viewState.viewStateRows.rowCount).toBe(numRows*2);
    });

    it('Copy and paste assembly header and 1st member rows', () => {
      setupGrid();
      const numRows = addAssembly();

      // Select rows
      component.viewState.setSelectionToRows(0, 1);
      expect(component.queryClipboardCopy()).toBeTruthy();
      expect(component.executeClipboardCopy()).toBeTruthy();

      // And paste them
      expect(component.executeClipboardPaste()).toBeTruthy();
      expect(component.viewState.viewStateRows.rowCount).toBe(numRows + 3);
    });

    it('Can refresh page', () => {
      setupGrid();
      const eiExe = component.eiCmdExecuter;
      expect(eiExe.queryRefresh(undefined)).toBeTruthy();
      expect(eiExe.executeRefresh()).toBeTruthy();
    });

    it('Can filldown', () => {
      setupGrid();
      const eice = component.eiCmdExecuter;
      expect(eice.executeFilldown(undefined)).toBeFalsy();

      const ei1 = new EstimateItem(component.estimate, 'ei1');
      ei1.code = '10';
      ei1.description = 'U210';

      const ei2 = new EstimateItem(component.estimate, 'ei2');
      ei1.code = '20';
      ei1.description = 'U235';

      component.transition.addEstimateItems(component.estimate, [ei1, ei2]);
      component.transition.refreshGridAfterAddingItems(ei1.id);

      // Select and copy 1 cell
      const flexGrid = component.spreadsheet.flexGrid;
      flexGrid.select(new CellRange(0, 1, 1, 1));
      expect(eice.executeFilldown(undefined)).toBeTruthy();

      // Wrong selection
      flexGrid.select(0, 0);
      expect(eice.executeFilldown(undefined)).toBeFalsy();

      // Hm, this has row2/col2 = -1
      //flexGrid.select(new CellRange(0, 0, 1, component.viewState.columns.length - 1));
      //expect(eice.executeFilldown(undefined)).toBeFalsy();
    });

    it('Copy and paste as insert', () => {
      setupGrid();
      const numRows = addAssembly();
      const eice = component.eiCmdExecuter;

      // Wrong view
      expect(eice.queryClipboardPasteInsert(undefined, undefined)).toBeFalsy();

      spyOn(component.viewState, 'getViewInfo').and.returnValue(<any>{key: 'Takeoff'});
      // No selection
      expect(eice.queryClipboardPasteInsert(undefined, undefined)).toBeFalsy();

      // Select and copy 1st/2nd member row
      component.viewState.setSelectionToRows(1, 2);
      expect(eice.queryClipboardCopy(undefined)).toBeTruthy();
      expect(eice.executeClipboardCopy()).toBeTruthy();

      // And paste it to 2nd
      component.viewState.setSelectionToRow(3);
      expect(eice.queryClipboardPasteInsert(undefined, undefined)).toBeTruthy();
      
      expect(eice.executeClipboardPasteInsert(undefined)).toBeTruthy();
      expect(component.viewState.viewStateRows.rowCount).toBe(numRows + 2);

      // Corner cases
      // 1. Assembly header
      component.viewState.setSelectionToRow(0);
      expect(eice.queryClipboardPasteInsert(undefined, undefined)).toBeTruthy();

      // 2. Multiple rows
      component.viewState.setSelectionToRows(1, 2);
      expect(eice.queryClipboardPasteInsert(undefined, undefined)).toBeFalsy();

      // 3. Header and 1st member
      component.viewState.setSelectionToRows(0, 7);
      expect(eice.queryClipboardPasteInsert(undefined, undefined)).toBeFalsy();

      const estimateItems: EstimateItem[] = [];
      const header = new EstimateItemParentHeader(component.estimate, '2');
      header.assemblyHeaderId = header.id;
      header.description = 'Assembly';
      estimateItems.push(header);

      let member = new EstimateItem(component.estimate, '22');
      member.assemblyMemberId = member.id;
      member.assemblyHeaderId = header.assemblyHeaderId;
      member.parentItemId = header.id;
      member.description = 'Member 1';
      estimateItems.push(member);

      member = new EstimateItem(component.estimate, '23');
      member.assemblyMemberId = member.id;
      member.assemblyHeaderId = header.assemblyHeaderId;
      member.parentItemId = header.id;
      member.description = 'Member 2';
      estimateItems.push(member);

      member = new EstimateItem(component.estimate, '24');
      member.assemblyMemberId = member.id;
      member.assemblyHeaderId = header.assemblyHeaderId;
      member.parentItemId = header.id;
      member.description = 'Member 3';
      estimateItems.push(member);

      const footer = new EstimateItemParentFooter(component.estimate, '25');
      header.estimateItemParentFooter = footer;
      footer.assemblyHeaderId = header.assemblyHeaderId;
      estimateItems.push(footer);

      component.transition.addEstimateItems(component.estimate, estimateItems);
      component.transition.refreshGridAfterAddingItems(estimateItems[0].id);

      expect(eice.executeClipboardCopy()).toBeTruthy();
      component.viewState.setSelectionToRow(5);
      expect(eice.queryClipboardPasteInsert(undefined, undefined)).toBeFalsy();

      component.viewState.setSelectionToRows(2, 7);
      expect(eice.queryClipboardPasteInsert(undefined, undefined)).toBeFalsy();

      expect(eice.executeClipboardCopy()).toBeTruthy();
      component.viewState.setSelectionToRow(5);
      expect(eice.queryClipboardPasteInsert(undefined, undefined)).toBeFalsy();

      component.viewState.setSelectionToRow(7);
      expect(eice.queryClipboardPasteInsert(undefined, undefined)).toBeFalsy();

      // Select and copy 1st member row
      component.viewState.setSelectionToRow(1);
      expect(eice.queryClipboardCopy(undefined)).toBeTruthy();
      expect(eice.executeClipboardCopy()).toBeTruthy();

      // And paste it to 0th
      component.viewState.setSelectionToRow(1);
      expect(eice.queryClipboardPasteInsert(undefined, undefined)).toBeTruthy();
      expect(eice.executeClipboardPasteInsert(undefined)).toBeTruthy();

      const estimateItem = new EstimateItem(component.estimate,'03');
      estimateItem.description = "item";

      component.transition.addEstimateItems(component.estimate, [estimateItem]);
      component.transition.refreshGridAfterAddingItems(estimateItem.id);

      component.viewState.setSelectionToRow(10);
      expect(eice.queryClipboardCopy(undefined)).toBeTruthy();
      expect(eice.executeClipboardCopy()).toBeTruthy();

      // And paste it to 0th
      component.viewState.setSelectionToRow(5);
      expect(eice.queryClipboardPasteInsert(undefined, undefined)).toBeFalsy();
    });

    it('Copy rows from one estimate and paste it in another', () => {
      let estimate = new MEPEstimateDto();
      estimate.id = '1';
      estimate.name = 'test';

      component.spreadsheet.initializeGrid();
      component.gotEstimate('1');
      expect(component.queryClipboardPaste()).toBeFalsy();

      const estimateItems: EstimateItem[] = [];

      const numRows = 3;
      for (let i = 1; i <= numRows; i++) {
        const ei = new EstimateItem(component.estimate, 'ei' + i);
        estimateItems.push(ei);
      }

      // Add 3 rows
      component.transition.addEstimateItems(component.estimate, estimateItems);
      component.transition.refreshGridAfterAddingItems(estimateItems[0].id);
      expect(component.viewState.viewStateRows.rowCount).toBe(3);
      expect(ViewRow.isDummyRow(component.spreadsheet.flexGrid.rows[0])).toBeFalsy();
      expect(ViewRow.isEmptyBottomRow(component.spreadsheet.flexGrid.rows[numRows])).toBeTruthy();

      //copy 2 rows
      component.viewState.setSelectionToRows(0, 1);
      expect(component.queryClipboardCopy()).toBeTruthy();
      expect(component.executeClipboardCopy()).toBeTruthy();

      //chnage the estimate
      estimate = new MEPEstimateDto();
      estimate.id = '2';
      estimate.name = 'new test';

      component.spreadsheet.initializeGrid();
      component.gotEstimate('2');

      // Then paste them
      expect(component.queryClipboardPaste()).toBeTruthy();
      expect(component.executeClipboardPaste()).toBeTruthy();
      expect(component.viewState.viewStateRows.rowCount).toBe(2);
    });
  });

  it('should show delete option when user click on a single cell', () => {
    setupGrid();

    const ei = new EstimateItem(component.estimate, 'ei1');
    ei.code = '10';
    ei.description = 'U210';
    component.transition.addEstimateItems(component.estimate, [ei]);
    component.transition.refreshGridAfterAddingItems(ei.id);

    // Select and delete 1 cell (description)
    component.viewState.setSelectionToCell(0, 1);
    expect(component.queryDelete()).toBeTruthy();
    expect(component.executeDelete()).toBeTruthy();
  });

  it('should get the list of toolbar icons in the grid', () => {
    const toolbarItems = fixture.debugElement.queryAll(By.css('#toolbar-icons'));
    fixture.detectChanges();
    expect(toolbarItems.length).toEqual(6); // 7 if TWINE_Alternates

    toolbarItems[0].nativeElement.click();
    fixture.detectChanges();

    expect(toolbarItems[0].nativeElement.classList.contains('selected')).toBeTruthy();
    expect(toolbarItems[1].nativeElement.classList.contains('selected')).toBeFalsy();

    toolbarItems[1].nativeElement.click();
    fixture.detectChanges();
    expect(toolbarItems[0].nativeElement.classList.contains('selected')).toBeFalsy();
    expect(toolbarItems[1].nativeElement.classList.contains('selected')).toBeTruthy();
  });

  it('should display add item modal popup', () => {
    // Show w/ attributeWbsTypeIds
    component.estimate.info.attributeWbsTypeIds = ['wt1'];
    const spy1 = spyOn(component.estimateAddItemPopup, 'show');
    component.showEstimateAddItemPopup();
    fixture.detectChanges();

    const addEstimateComponent = fixture.debugElement.query(By.directive(AddEstimateItemComponent));
    const addEstimateSelector = fixture.debugElement.query(By.css('twineworkspace-add-estimate-item')); 
    
    expect(addEstimateComponent).toBeTruthy();
    expect(addEstimateSelector).toBeTruthy();
    expect(spy1).toHaveBeenCalled();
    expect(component.showAddItemScreen).toBeTruthy();
    expect(component.attributeWbsTypeIds.length).toBe(1);

    // Cancel to hide
    component.hideEstimateAddItemPopup([undefined, undefined], 'cancel');

    // Show w/o attributeWbsTypeIds
    component.estimate.info.attributeWbsTypeIds = undefined;
    component.showEstimateAddItemPopup();
    expect(component.attributeWbsTypeIds.length).toBe(0);

    // Requires ids
    const item1 = new AddEstimateTakeoffItem();
    item1.id = 'ei1';
    // Set itemDto before code
    item1.itemDto = new ItemDto();
    item1.code = '10:0001';
    
    // Hide it
    component.estimate = new Estimate('test', 'test');
    const spy2 = spyOn(component.estimateAddItemPopup, 'hide');

    component.hideEstimateAddItemPopup([[item1], ['wt1']], 'ok');
    expect(spy2).toHaveBeenCalled();

    component.estimateAddItemPopup = undefined;
    component.showEstimateAddItemPopup();
    expect(spy1).toHaveBeenCalled();

    component.hideEstimateAddItemPopup([[item1], ['wt1']], 'ok');
    expect(spy2).toHaveBeenCalled();
  });

  it('should add and subtract with takeoffqty value', () => {
    component.onAdd(11);

    component.estimate = new Estimate('1', 'test');
    component.estimate.typeId = '2';
    const item = new EstimateItem('1', '3');
    item.takeoffQuantity = 5;
    component.takeoffCalculatorEstimateItem = item;

    component.onAdd(11);
    expect(component.takeoffCalculatorEstimateItem.takeoffQuantity).toBe(16);

    component.onSubtract(2);
    expect(component.takeoffCalculatorEstimateItem.takeoffQuantity).toBe(14);

    // Assm header
    component.takeoffCalculatorEstimateItem = new EstimateItem('1', '2');
    component.takeoffCalculatorEstimateItem.assemblyHeaderId = '4';
    component.takeoffCalculatorEstimateItem.childItems = [item];

    component.assemblyMemberCalculationResults = [new FormulaResult()];
    component.assemblyMemberCalculationResults[0].value = 6;
    component.assemblyMemberCalculationResults[0].unit = 'sqft';

    component.onAdd(11);

    // Error
    spyOn(component, 'updateItemTakeoffQty').and.throwError('error');
    component.onAdd(11);
  });

  it('should updateCalculatorValueChange', () => {
    let values: VariableValue[] = [];
    let variables: Variable[] = [new Variable('id1', 'Wall length', 'ft'), new Variable('id2', 'Wall height', 'ft')];

    let result = component.updateCalculatorValueChange(values, variables, 'Wall length', 30);
    expect(result).toBe(true);
    expect(values.length).toBe(1);
    expect(values[0].value).toBe(30);

    result = component.updateCalculatorValueChange(values, variables, 'Wall length', 40);
    expect(result).toBe(true);
    expect(values.length).toBe(1);
    expect(values[0].value).toBe(40);
    
    result = component.updateCalculatorValueChange(values, variables, 'Pizza length', 50);
    expect(result).toBe(false);
    expect(values.length).toBe(1);
    expect(values[0].value).toBe(40);

    result = component.updateCalculatorValueChange(values, variables, 'Wall height', 10);
    expect(result).toBe(true);
    expect(values.length).toBe(2);
    expect(values[1].value).toBe(10);

    spyOn(component, 'updateCalculatorValueChange').and.returnValue(true);
    component.onTakeoffCalculatorValueChange({name: 'Wall height', value: 10, otherFieldsHasError: false});
  });

  it('clear deleted WbsType', () => {
    let estimate = new Estimate('21', 'test 1');
    estimate.name = "test";
    const wbsType = new WbsType('1', '1', 'test', 'code');   

    const wbsHierarchy = new WbsHierarchy('1', '1', 'test', 'code');   
    wbsHierarchy.id = '1';

    wbsType.wbsHierarchy = wbsHierarchy;    
    wbsHierarchy.wbsTypes = [wbsType];
    
    estimate.wbsTypes.add(wbsType);
        
    const systemWbsesFacade = TestBed.inject(SystemwbsesFacade); 
    component.estimate = estimate;    
    const spy = spyOnProperty(systemWbsesFacade, 'deletedWbsType$', 'get').and.returnValue(of('1'));
    component.ngOnInit();
    expect(spy).toHaveBeenCalled();
    fixture.detectChanges();
  }); 

  /*it('ngOnInit', () => {
  //   let estimate = new EstimateDto()
  //   const estimateFacade = TestBed.inject(EstimatesFacade);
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
  //   const estimateItemFacade = TestBed.inject(EstimateItemsFacade);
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
  //   const estimateItemFacade = TestBed.inject(EstimateItemsFacade);
  //   const estimateFacade = TestBed.inject(EstimatesFacade);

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
  //   const costTypesFacade = TestBed.inject(CosttypesFacade);
  //   const costTypesSpy = spyOnProperty(costTypesFacade, 'allCosttypes$').and.returnValue(of([costType]));
  //   component.ngOnInit();
  //   expect(costTypesSpy).toHaveBeenCalled();
  // })

  // Side panel
  it('onOpenSidePanel', () => {
    const spy = spyOn(component.sidePanel, 'show');
    component.onOpenSidePanel();
    expect(spy).toHaveBeenCalled();

    component.sidePanel = new SidePanelComponent();
    component.selectedPanelToolbarName = PtbItemNames.groupSort;
    component.onOpenSidePanel();
    expect(spy).toHaveBeenCalled();

    component.sidePanel = undefined;
    component.onOpenSidePanel();

    component.sidePanel = new SidePanelComponent();
    component.selectedPanelToolbarName = PtbItemNames.estimateInfo;
    component.onOpenSidePanel();
    expect(spy).toHaveBeenCalled();

    component.onCloseSidePanel();
    expect(component.sidePanel.isVisible).toBeFalsy();

    const dto = new TrackableChangeDto();
    dto.id = '1';
    dto.idOfRecord = '1';
    dto.typeIdOfRecord = TypeId.EstimateItem;
    dto.changeType = ChangeType.Update;
    dto.changeMethod = ChangeMethod.CellEdit;
    dto.baseChangeFieldName = 'code';
    dto.timeStamp = new Date();
    dto.userId = 'uid';
    dto.userName = 'userName';
    dto.fromValues = {
        code: undefined, costItemsByCode: "{}", wbsItemsByCode: JSON.stringify(undefined),
        imageName: undefined, memo: undefined, note: undefined, isTaxable: undefined
    };
    dto.toValues = {
        code: 'Code', costItemsByCode: "{}", wbsItemsByCode: JSON.stringify({'UniFormat_1#UniFormat': {code: 'A', name: 'Name'}}),
        imageName: 'image.jpg', memo: 'Memo', note: 'Note', isTaxable: true,
        wbsChangeCodeName: 'wbsItemsByCode'
    };
    dto.addedRecord = null;
    dto.deletedRecord = null;

    const eihSvc = TestBed.inject(EstimateItemHistoryService);
    const spy5 = spyOn(eihSvc, 'getForEstimate').and.returnValue(of([dto]));

    component.selectedPanelToolbarName = PtbItemNames.changeHistory;
    component.onOpenSidePanel();
    component.doLoadHistoryFromService(component.estimate);
    expect(spy5).toHaveBeenCalled();
  });

  it('handle panel toolbar', () => {
    expect(component.panelToolbarHelper.items.length).toBe(Object.keys(PtbItemNames).length);

    component.estimate = new Estimate('1', 'test');
    component.estimate.info.projectSize = 1000;
    component.estimate.info.projectUnit = 'm2';

    const spy = spyOn(component.sidePanel, 'show');
    component.selectPanelTooblarItem(PtbItemNames.estimateInfo);
    fixture.detectChanges();

    expect(spy).toHaveBeenCalled();
    expect(component.selectedPanelToolbarName).toBe(PtbItemNames.estimateInfo);

    component.updateEstimate({fieldName: 'name', oldValue: 'test'});
    document.getElementById('units-comboInput').remove();
    component.updateEstimate({fieldName: 'info.projectSize', oldValue: 1000});
    component.onCloseSidePanel();

    component.selectPanelTooblarItem(PtbItemNames.groupSort);
    fixture.detectChanges();

    expect(component.selectedPanelToolbarName).toBe(PtbItemNames.groupSort);
    component.onCloseSidePanel();

    component.selectPanelTooblarItem(PtbItemNames.estimateWbs);
    fixture.detectChanges();

    expect(component.selectedPanelToolbarName).toBe(PtbItemNames.estimateWbs);
    component.onCloseSidePanel();
    expect(component.sidePanel.isVisible).toBeFalsy();
    expect(component.isCreateWbsSidePanelViewMode).toBeFalsy();

    component.selectPanelTooblarItem(PtbItemNames.filter);
    fixture.detectChanges();
    component.onCloseSidePanel();

    component.selectPanelTooblarItem(PtbItemNames.takeoffCalculator);

    expect(component.selectedPanelToolbarName).toBe(PtbItemNames.takeoffCalculator);
    expect(component.activeSidePanelIsTakeoffCalc).toBeFalsy();

    component.onCloseSidePanel();
    expect(component.sidePanel.isVisible).toBeFalsy();
    expect(component.isCreateWbsSidePanelViewMode).toBeFalsy();

    component.isCreateWbsSidePanelViewMode = true;
    component.sidePanel = undefined;
    component.onCloseSidePanel();
    expect(component.isCreateWbsSidePanelViewMode).toBeTruthy();
  });

  it('should display create panel view mode', () => {
    component.isCreateWbsSidePanelViewMode = false;
    component.displayCreateWbsPanelView({caller: 'estimate-wbs', wbsType: WbsTypeClients.estimate});
    expect(component.isCreateWbsSidePanelViewMode).toBe(true);
  });

  it('should close side panel', () => {
    component.isCreateWbsSidePanelViewMode = true;
    component.onCloseSidePanel();
    expect(component.isCreateWbsSidePanelViewMode).toBe(false);
  });

  it('on WBS Create Cancel', () => {
    component.isCreateWbsSidePanelViewMode = true;

    component.onWBSCancel();
    expect(component.isCreateWbsSidePanelViewMode).toBeFalsy();
  });

  it('calculate Height', () => {
    const sorts = [
      new ViewSortInfo(EstimateItem.typeId, 'code', 'Code', DataType.String),
      new ViewSortInfo(EstimateItem.typeId, 'description', 'Description', DataType.String)
    ];

    const sort = EditingViewSortInfo.fromViewSortInfo(sorts[0]);
    component.chipHelper.chipItems.push(sort);
    component.chipListRow = undefined;
    component.ngAfterViewChecked();
    expect(component.estimateGrid.nativeElement.style.height).toBeDefined();

    component.estimateGrid = undefined;
    component.calculateHeight();
  });

  /* TODO: fix
  it('wbs Has Complete Path && find First Complete Path', () => {
    const estimate = new Estimate('test', 'test');
    EstimateDataSource.buildMockEstimate(estimate);
    const wbses = estimate.wbsItems.getAll();
    const Types = estimate.wbsTypes.getAll();

    expect(component.wbsHasCompletePath(wbses[0], Types)).toBeFalsy();
    expect(component.findFirstCompletePath(wbses[0], Types)).toBeUndefined();

    wbses[0].wbsType = Types[Types.length - 1];
    expect(component.findFirstCompletePath(wbses[0], Types)).toBeTruthy();

    component.isChoosable = undefined;
    wbses[0].wbsType = Types[1];
    expect(component.findFirstCompletePath(wbses[0], Types)).toBeFalsy();
  });*/

  xit('should show deleted modal', () => {
    const id = 'deleted-modal';
    const helper = new TestHelper(fixture.debugElement);
    helper.cantHaveIds([id]);

    component.deleted = true;
    fixture.detectChanges();
    helper.mustHaveIds([id]);
  });

  function setupServices(eid: string) {
    const estimate = new MEPEstimateDto();
    estimate.id = eid;
    estimate.name = 'test';

    const esSvc = TestBed.inject(EstimateService);
    spyOn(esSvc, 'getById').and.returnValue(of(estimate));

    // Create a hierarchy w/ 2 levels
    const estWt = new WbsTypeDto();
    estWt.name = 'Est WBS';
    estWt.code = estWt.name.toIdentifier();
    estWt.clientId = eid;
    estWt.wbsTypeClient = WbsTypeClients.estimate;
    estWt.id = '1';
    // Don't set it
    //estWt.rootWorkBreakDownTypeId = '0';

    const lvl1 = new WbsTypeDto();
    lvl1.name = 'Level 1';
    lvl1.code = lvl1.name.toIdentifier();
    lvl1.clientId = eid;
    lvl1.wbsTypeClient = WbsTypeClients.estimate;
    lvl1.id = '2';
    lvl1.parentWorkBreakDownTypeId = estWt.id;

    const lvl2 = new WbsTypeDto();
    lvl2.name = 'Level 2';
    lvl2.code = lvl2.name.toIdentifier();
    lvl2.clientId = eid;
    lvl2.wbsTypeClient = WbsTypeClients.estimate;
    lvl2.id = '3';
    lvl2.parentWorkBreakDownTypeId = lvl1.id;

    const lvl3 = new WbsTypeDto();
    lvl3.name = 'Level 3';
    lvl3.code = lvl3.name.toIdentifier();
    lvl3.clientId = eid;
    lvl3.wbsTypeClient = WbsTypeClients.estimate;
    lvl3.id = '4';
    lvl3.parentWorkBreakDownTypeId = lvl2.id;

    const wtSvc = TestBed.inject(WbsTypeService);
    spyOn(wtSvc, 'get').and.returnValue(of([estWt, lvl1, lvl2, lvl3]));

    const wbs1 = new WbsDto();
    wbs1.name = 'D1';
    wbs1.code = '100';
    wbs1.id = '1';
    wbs1.workBreakDownTypeId = lvl1.id;

    const wbs2 = new WbsDto();
    wbs2.name = 'D2';
    wbs2.code = '200';
    wbs2.id = '2';
    wbs2.workBreakDownTypeId = lvl2.id;
    wbs2.parentWorkBreakDownId = wbs1.id;

    const wbs3a = new WbsDto();
    wbs3a.name = 'D3A';
    wbs3a.code = '301';
    wbs3a.id = '3';
    wbs3a.workBreakDownTypeId = lvl3.id;
    wbs3a.parentWorkBreakDownId = wbs2.id;

    const wbs3b = new WbsDto();
    wbs3b.name = 'D3B';
    wbs3b.code = '302';
    wbs3b.id = '4';
    wbs3b.workBreakDownTypeId = lvl3.id;
    wbs3b.parentWorkBreakDownId = wbs2.id;

    const wbsSvc = TestBed.inject(WbsService);
    spyOn(wbsSvc, 'get').and.returnValue(of([wbs1, wbs2, wbs3a, wbs3b]));
// const item = new TakeoffServiceEstimateItemDto();
    // item.auditType = '';
    // item.groupId = eid;
    // item.itemId = '1';

    // const workBreakDownIds: { [wbsTypeCode: string]: string } = {};
    // workBreakDownIds[lvl2.code] = wbs3a.id;

    // item.secondaryPayload = JSON.stringify({
    //   id: item.itemId,
    //   groupId: item.groupId, // REQUIRED or item won't be added to estimate!
    //   costs: {},
    //   workBreakDownIds: workBreakDownIds
    // });
    const item = new EstimateItem( eid,'1');
    const workBreakDownIds: { [wbsTypeCode: string]: string } = {};
    workBreakDownIds[lvl2.code] = wbs3a.id;
    item.costs  = {};
    item.workBreakDownIds =  workBreakDownIds;

    const result: EstimateItem[] = [];
    result.push(item);
    const eiSvc = TestBed.inject(EstimateItemService);
    spyOn(eiSvc, 'getByEstimateId').and.returnValue(of(result));
 }

  it('can chooseBox', () => {
    const eid = '1';
    setupServices(eid);
    // Sets up grid wrapper
    component.spreadsheet.initializeGrid();
    // Adds 101 rows
    component.gotEstimate(eid);
    // Somehow, component.spreadsheet.flexGrid.columns.length=component.viewState.columns.length-1

    const estimateItems = component.estimate.estimateItems.getAll();
    // Should have 3 wbs items
    const wbsKeys = Object.keys(estimateItems[0].wbsItemsByCode);
    expect(wbsKeys.length).toBe(3);
    // Should have 1 estimate item
    expect(component.estimate.estimateItems.length).toBe(1);   

    // value is 301; see above
    const fieldName = 'wbsItemsByCode.' + wbsKeys[2] + '.code';
    expect(component.isChoosable(estimateItems[0], fieldName).canOpenChooser).toBeTruthy();
    const chooseBoxData = component.wbsChooser.getChooseBoxData(estimateItems[0], fieldName, component.estimate.wbsItems.getAll()[2].code);
    expect(chooseBoxData).toBeDefined();

    const fieldName1 = 'wbsItemsByCode.' + wbsKeys[2] + '.code';
    expect(component.isChoosable(estimateItems[0] as unknown as EstimateItemGroupRow, fieldName1).canOpenChooser).toBeTruthy();

    // Select 302
    const selected = new ChoiceSelected();

    // Level 1, second item
    selected.list = 0;
    selected.index = 1;
    component.wbsChooser.chooseBoxSelection(selected, chooseBoxData);

    // Level 2, Unassigned item
    selected.list = 1;
    selected.index = 0;
    component.wbsChooser.chooseBoxSelection(selected, chooseBoxData);

    // Level 2, second item
    selected.list = 1;
    selected.index = 1;
    component.wbsChooser.chooseBoxSelection(selected, chooseBoxData);

    // Level 3, second item
    selected.list = 2;
    selected.index = 1;
    component.wbsChooser.chooseBoxSelection(selected, chooseBoxData);

    // For calling estimateDataAccess.updateItem
    const wbsTypes = component.estimate.wbsTypes.getAll();
    const wbsType = wbsTypes.find(wt => wt.code === 'Level_1#Est_WBS');
    const hier = wbsType.wbsHierarchy.wbsTypes;
    const last = hier.length - 1;
    const bottomWbsType = hier[last];

    const estItem = chooseBoxData.item as EstimateItem;
    const oldItem = estItem.wbsItemsByCode[bottomWbsType.code];
    estItem.wbsItemsByCode[bottomWbsType.code] = undefined;

    const bottomWbsItem = component.estimate.wbsItems.getAll().find(w => w.isUnassignedWbsItem && w.wbsTypeId === bottomWbsType.id);
    let oldId: string;
    if (bottomWbsItem) {
      oldId = bottomWbsItem.id;
      bottomWbsItem.id = '0';
    }

    component.wbsChooser.chooseBoxAccept(chooseBoxData);
    // Restore
    estItem.wbsItemsByCode[bottomWbsType.code] = oldItem;
    if (oldId) bottomWbsItem.id = oldId;

    // Dbl click 1st WBS cell
    component.gridCellDblClicked({event: undefined, rowIndex: 0, columnIndex: 0});
    component.openChooseBox(0, 99, undefined);
    component.doUnitConversion(1, 'm', 'ft');
    component.chooserClose();
  });

  it('validateSidePanelData', () => {
    component.estimate = new Estimate('1', 'test');
    component.estimate.info.projectSize = 1000;
    component.estimate.info.projectUnit = 'm2';

    expect(component.panelToolbarHelper.items.length).toBe(Object.keys(PtbItemNames).length);

    component.panelToolbarHelper.items[1].selected = true;
    component.panelToolbarHelper.items[1].disabled = true;

    component.validateSidePanelData();
    expect(component.panelToolbarHelper.items[0].selected).toBeTruthy();

    const router = TestBed.inject(Router);
    spyOnProperty(router, 'url').and.returnValue('/estimates/1/wbs');
    component.panelToolbarHelper.items[1].selected = true;
    component.panelToolbarHelper.items[1].disabled = true;

    component.validateSidePanelData();
  });

  describe('TotalsPage', () => {
    it('manageTotalsPage', () => {
      component.setManageTotalsPagePanelVisibilty(true);
      expect(component.showManageTotalsPage).toBeTruthy();
      component.totalsPageConfirmOk();
      component.totalsPageConfirmCancel();
    });
  
    it('on navigating back to estimate grid', () => {
      //const value = {showTotalsPageItems: false }
      component.setManageTotalsPagePanelVisibilty(false);
      expect(component.showManageTotalsPage).toBeFalsy();
    });
  
    it('restoreTotalsPageItem', () => {
      const totalsPageItem = new TotalsPageItem('', '1', 'item1', TotalsPageItemType.Markup, MarkupCalcType.Percent);
      // Don't spy or it'll be stubbed
      //const spy = spyOn(component, 'totalsPageItemFieldChanged');
      component.restoreTotalsPageItem(totalsPageItem);
      expect(component.estimate.totalsPageItems.length).toBeTruthy();
    });

    it('add/remove item', () => {
      component.changeView(ViewInfoKeys.TotalsPage);

      // TODO: Right logic
      const totalsPageItem = new TotalsPageItem('', '1', 'item1', TotalsPageItemType.Markup, MarkupCalcType.Percent);
      component.totalsPageItemAdded({item: totalsPageItem, method: ChangeMethod.RowAdd});
      expect(totalsPageItem.estimateId).toBe(component.estimate.id);

      component.totalsPageItemDeleted(totalsPageItem);

      // Coverage for undo/redo
      component.onToolbarButton('undo');
      fixture.detectChanges();
      component.onToolbarButton('redo');
    });
  });

  it('printExportFunctors', () => {
    expect(component.printExportFunctors).toBeUndefined();

    component.selectedEstimateView = ViewInfoKeys.TotalsPage;
    expect(component.printExportFunctors).toBeDefined();

    const dataItem = new TotalsPageRowItem('1', '2', '');
    dataItem.type = TotalsPageRowItemType.Spacer;
    component.printExportFunctors.itemExcludedFunc(dataItem);
    component.printExportFunctors.beforePrintFunc(dataItem);
    component.printExportFunctors.afterPrintFunc(dataItem);
  });

  it('should double click row header/cell and F2', () => {
    setupGrid();
    setupRows(1);

    const spy1 = spyOn(component.itemExplorerDialog, 'show');
    component.gridRowHeaderDblClicked({event: undefined, rowIndex: 0});
    expect(spy1).toHaveBeenCalled();

    const spy2 = spyOn(component.itemExplorerDialog, 'hide');
    component.hideItemExplorer(undefined);
    expect(spy2).toHaveBeenCalled();

    component.gridCellDblClicked({event: undefined, rowIndex: 0, columnIndex: 0});

    //TODO:
    // component.viewState.setSelectionToCell(0, 0);
    // component.gridCommandKeyPressed({key: KeyboardEventKey.F2} as KeyboardEvent);

    component.changeView(ViewInfoKeys.TotalsPage);
    fixture.detectChanges();
    const setManageTotalsPagePanelVisibiltySpy = spyOn(component, 'setManageTotalsPagePanelVisibilty');
    component.gridRowHeaderDblClicked({event: undefined, rowIndex: 0});
    expect(setManageTotalsPagePanelVisibiltySpy).not.toHaveBeenCalled();
    
    component.hideItemExplorer(undefined);
    component.itemExplorerDialog = undefined;
    component.hideItemExplorer(undefined);

    // Coverage
    component.hideRepriceDialog({repriceDetails: undefined});
    component.hideRepriceDialog(undefined);
  });

  it('should click rowheader', () => {

    component.gridRowHeaderClicked(true)
    expect(component.toolbarHelper.getItem('delete').disabled).toBeFalsy();

    // component.gridRowHeaderClicked(false)
    // expect(component.toolbarHelper.getItem('delete').disabled).toBeTruthy();
  })

  it('get project estimates', () => {
    let estimate = new MEPEstimateDto();
    estimate.id = '2';
    estimate.name = 'project';
    estimate.createdDate = new Date();
    const estimateList = [];
    estimateList.push(estimate);
    estimate = new MEPEstimateDto();
    estimate.id = '1';
    estimate.name = 'new project';
    estimate.createdDate = new Date();
    estimate.projectId = '1';
    estimateList.push(estimate);

    const allEstimates = spyOnProperty(estimateFacadeStub, 'allEstimates$', 'get').and.returnValue(of(estimateList));
    component.ngOnInit();
    expect(allEstimates).toHaveBeenCalled();

    fixture.detectChanges();
    allEstimates.and.returnValue(of([]));
    component.ngOnInit();
    expect(allEstimates).toHaveBeenCalled();

    const sharedEstSpy = spyOnProperty(TestBed.inject(SharedEstimateService), 'selectedEstimateId$').and.returnValue(of('1'));
    component.ngOnInit();
    expect(sharedEstSpy).toHaveBeenCalled();
  });

  it('takeoff calculator state values should be empty if the selected item is an empty bottom row', () => {
    // for empty bottom row the entity should be undefined
    const entity = undefined;
    const setupTakeoffCalculatorOnEstimateItemSpy = spyOn(component, 'setupTakeoffCalculatorOnEstmateItem');
    component.gridSelectedItemChanged(entity);
    expect(setupTakeoffCalculatorOnEstimateItemSpy).toHaveBeenCalledWith(undefined);
    expect(component.takeoffCalculatorState.values.length).toBe(0);
    expect(component.takeoffCalculatorState.variablesList.length).toBe(0);
    expect(component.takeoffCalculatorValues.length).toBe(0);
  });

  it('gridSelectedItemChanged', () => {
    expect(component.takeoffCalculatorEstimateItem).toBeUndefined();

    component.panelToolbarHelper.panelToolbarItemTakeoffCalc.selected = true;
    component.gridSelectedItemChanged(new ViewRow(new EstimateItem('eid', 'id')));
    expect(component.takeoffCalculatorEstimateItem).toBeDefined();
    expect(component.selectedTotalsPageItemId).toBeFalsy();

    component.gridSelectedItemChanged(new ViewRow(new EstimateItem('eid', 'id1')));

    const entity = new EstimateItem('eid', 'id1');
    const viewRow = new ViewRow(entity);
    entity.formulaId = '1';
    component.gridSelectedItemChanged(viewRow);
    component.itemFieldChanged(entity.id, 'formulaId', ChangeMethod.CellEdit);

    const entity1 = new TotalsPageRowItem('eid', 'id2');
    const viewRow1 = new ViewRow(entity1);
    component.gridSelectedItemChanged(viewRow1);

    entity1.type = TotalsPageRowItemType.CostType;
    entity1.estimate = <any>{totalsPageItemNetCostId: '1'}
    component.gridSelectedItemChanged(viewRow1);

    component.itemFieldChanged('id1', 'takeoffUnit', ChangeMethod.CellEdit);
    component.viewState.selectionChangedSubject.next();
    component.viewState.selectedItemChangedSubject.next();

    component.itemFieldChanged('id2', 'takeoffUnit', ChangeMethod.CellEdit);
  })

  describe('setupTakeoffCalculatorOnEstmateItem', () => {
    const eid = 'eid';

    it('most cases', () => {
      // Footer case
      component.setupTakeoffCalculatorOnEstmateItem(new EstimateItemParentFooter(eid, '0'));
      expect(component.takeoffCalculatorEstimateItem).toBeUndefined();

      // Formula found
      const estItem = new EstimateItem(eid, '3');
      estItem.formulaId = '1';
      const formula = new Formula();
      formula.id = estItem.formulaId;
      formula.variables = [new Variable()];
      formula.variables[0].initialValue = 0;

      spyOn(TestBed.inject(FormulaRepository), 'getById').and.returnValue(of(formula));
      component.setupTakeoffCalculatorOnEstmateItem(estItem);

      // Header
      const header = new EstimateItem(eid, '1');
      header.assemblyHeaderId = '1';
      const child = new EstimateItem(eid, '2');
      header.childItems = [child];
      child.description = 'desc';
      child.takeoffUnit = 'sqft';
      child.assemblyHeaderId = undefined;
      child.assemblyMemberId = '1';

      spyOn(TestBed.inject(AssemblyFormulaRepository), 'getAssemblyFormulaById').and.returnValue(of(formula));
      component.setupTakeoffCalculatorOnEstmateItem(header);

      spyOn(TestBed.inject(AssemblyFormulaRepository), 'getAssemblyMemberFormulaById').and.returnValue(of(formula));
      component.setupTakeoffCalculatorOnEstmateItem(child);
    })

    it('formula not found for assembly header', () => {
      const header = new EstimateItem(eid, '1');
      header.assemblyHeaderId = '1';
      spyOn(TestBed.inject(FormulaRepository), 'getById').and.returnValue(of(undefined));
      spyOn(TestBed.inject(AssemblyFormulaRepository), 'getAssemblyFormulaById').and.returnValue(of(undefined));

      component.setupTakeoffCalculatorOnEstmateItem(header);
      expect(component.takeoffCalculatorEstimateItem).toBeDefined();
    })

    it('formula not found for est item', () => {
      const estItem = new EstimateItem(eid, '0');
      estItem.formulaId = '1';
      spyOn(TestBed.inject(FormulaRepository), 'getById').and.returnValue(of(undefined));
      component.setupTakeoffCalculatorOnEstmateItem(estItem);
      expect(component.takeoffCalculatorEstimateItem).toBeDefined();
    })

    it('catch error from getAssemblyFormulaById', () => {
      const estItem = new EstimateItem(eid, '0');
      estItem.formulaId = '1';
      spyOn(TestBed.inject(FormulaRepository), 'getById').and.returnValue(of(undefined));
      spyOn(component, 'createAutoFormulaFromEstItem').and.throwError('error');
      component.setupTakeoffCalculatorOnEstmateItem(estItem);
      expect(component.takeoffCalculatorEstimateItem).toBeDefined();
    })

    it('getFormulaFromEstItem error', () => {
      const estItem = new EstimateItem(eid, '0');
      estItem.formulaId = '1';
      estItem.assemblyHeaderId = undefined;
      estItem.assemblyMemberId = '1';
      spyOn(TestBed.inject(FormulaRepository), 'getById').and.returnValue(throwError('error'));
      component.setupTakeoffCalculatorOnEstmateItem(estItem);
      expect(component.takeoffCalculatorEstimateItem).toBeDefined();
    })
  })

  it('calculateQuantityResult', () => {
    const eid = 'eid';

    component.setupTakeoffCalculatorOnEstmateItem(new EstimateItemParentFooter(eid, '0'));
    expect(component.takeoffCalculatorEstimateItem).toBeUndefined();
    component.calculateQuantityResult(undefined);

    const variable1 = new Variable();
    variable1.name = "Length";
    variable1.unit = "ft";
    variable1.order = 0;
    const variable2 = new Variable();
    variable2.name = "Width";
    variable2.unit = "ft";
    variable2.order = 1;

    const formula = new Formula();
    formula.id = 'f1';
    formula.name = 'Formula1';
    formula.variables = [variable1, variable2];
    formula.unit = "sqft";
    formula.formulaDefinition = "Length * Width";
    let formulas = [formula];

    component.doCalculateQuantityResult(formulas, [new VariableValue('Length', 1, 'ft'), new VariableValue('Width', 1, 'ft')]);

    const perimeter = new Formula();
    perimeter.id = 'f2';
    perimeter.name = 'Formula2';
    perimeter.variables = [variable1, variable2];
    perimeter.unit = "ft";
    perimeter.formulaDefinition = "2 * (Length + Width)";

    component.doCalculateQuantityResult([formula, perimeter], [new VariableValue('Length', 1, 'ft'), new VariableValue('Width', 1, 'ft')]);
    
    spyOn(component.formulaEngineManager, 'evaluateFormula').and.returnValue(throwError('error'));
    component.doCalculateQuantityResult([formula], [new VariableValue('Length', 1, 'ft'), new VariableValue('Width', 1, 'ft')]);
    spyOn(component.formulaEngineManager, 'evaluateFormulas').and.returnValue(throwError('error'));
    component.doCalculateQuantityResult([formula, perimeter], [new VariableValue('Length', 1, 'ft'), new VariableValue('Width', 1, 'ft')]);

    component.takeoffCalculatorEstimateItem = new EstimateItem(eid, '1');
    component.takeoffCalculatorEstimateItem.assemblyMemberId = '1';

    component.takeoffCalculatorEstimateItem.childItems = [new EstimateItem(eid, '2')];
    formulas = [new Formula(), undefined];
    component.ensureFormulas(formulas);

    component.takeoffCalculatorEstimateItem = new EstimateItem(eid, '1');
    component.takeoffCalculatorEstimateItem.formulaId = '1';
    spyOn(TestBed.inject(FormulaRepository), 'getById').and.returnValue(throwError('error'));
    component.calculateQuantityResult([]);
  });
  
  it('onToolbarButton',()=>{
    const focusSpy = spyOn(component.spreadsheet.flexGrid, 'focus');
    component.onToolbarButton('refresh');

    component.onToolbarButton('delete');

    component.onToolbarButton('cut');

    component.onToolbarButton('paste');

    component.estimate = new Estimate('test', 'test');
    const printSpy = spyOn(component.spreadsheet, 'print');
    component.onToolbarButton('print');
    expect(printSpy).toHaveBeenCalled();
    
    const exportSpy = spyOn(component.spreadsheet.helper, 'export');
    component.onToolbarButton('export');
    expect(exportSpy).toHaveBeenCalled();

    component.onToolbarButton('copy');
    expect(focusSpy).toHaveBeenCalled();

    component.onToolbarButton('reprice');
  });

  it("On adding new wbs, It should update the list of field Infos",()=>{
    const eid = '1';
    setupServices(eid);

    component.onWBSCreate({wbsTypeId: '1', caller: ''});
    expect(component.estimateItemFieldInfoDisplayCategories.length).toBeGreaterThan(0);
    let wbsType = {code:'1', id: '1',isOnline: false, name: 'wbs'} as WbsType;
    wbsType.wbsItems = new RepositoryById<WbsItem>();
    wbsType.wbsItems.add(new WbsItem('id','id','11','item 1'));
    component.estimate =  new Estimate('test', 'test');
    component.estimate.wbsHierarchies.add(new WbsHierarchy(component.estimate.id, 'id', 'name', '111', [wbsType]));
    component.estimate.wbsTypes.add(wbsType);
    component.estimate.info.alternateWbsTypeIds = ['wt1'];
    component.estimateWbsTypeId = "id";

    component.onCloseWbsItemsTable([{code:'1', id: '1',isOnline: true, name: 'wbs edited'}]);
    expect(component.estimate.wbsHierarchies.getAll()[0].name).toEqual("wbs edited");
  })
  //TODO:
  // it('Ctrl-cvxd', () => {
  //   setupViewColumns();
  //   setupRows(3);
  //   ['c', 'v', 'x', 'd'].forEach(key => expect(component.onKeyDownGrid(createKeyboardEvent(key, true))).toBeUndefined());

  //   const row = component.flexGrid.rows[0] as ViewRow;
  //   ['c', 'v', 'x', KeyboardEventKey.Delete].forEach(key => {
  //     component.viewState.setSelectionToCell(0, 1);
  //     component.dblClickCell(undefined, {row: row, col: component.flexGrid.columns[1]});
  //     expect(component.onKeyDownGrid(createKeyboardEvent(key, true))).toBeUndefined();
  //   });

  //   // queryXXX
  //   spyOn(component, 'queryClipboardCopy').and.returnValue(true);
  //   component.clipboardCopy();

  //   spyOn(component, 'queryClipboardPaste').and.returnValue(true);
  //   component.clipboardPaste();

  //   spyOn(component, 'queryClipboardCut').and.returnValue(true);
  //   component.clipboardCut();

  //   spyOn(component, 'queryClipboardDelete').and.returnValue(true);
  //   component.clipboardDelete();

  //   spyOn(component, 'queryFilldown').and.returnValue(true);
  //   component.filldown();    
  // });

  it('onAlternateItemChecked', () => {
    const estimate = component.estimate;
    let wbsHierarchy = new WbsHierarchy(estimate, "hierId1", "EstWbsHier");
    let wbsType = new WbsType(estimate, "wbsTypeId1", "EstWbs", "EstWbs");
    let wbsItem = new WbsItem(estimate, "wbsItemId1", "3000", "Concrete", wbsType);
    wbsHierarchy.wbsTypeClient = wbsType.wbsTypeClient = WbsTypeClients.estimate;
    wbsType.clientId = estimate.id;
    wbsType.wbsItems.add(wbsItem);
    wbsType.wbsHierarchy = wbsHierarchy;
    wbsHierarchy.wbsTypes.push(wbsType);
    estimate.wbsHierarchies.add(wbsHierarchy);
    estimate.wbsTypes.add(wbsType);
    estimate.wbsItems.add(wbsItem);
    wbsItem.wbsItemFlags = WbsItemFlags.IsUnassignedWbs;

    component.onAlternateItemChecked([{id: 'wbsItemId1', checked: false}]);

    estimate.info.alternateWbsTypeIds = [wbsHierarchy.id];
    component.updateEstimate({fieldName: 'info.alternateWbsTypeIds', oldValue: []});
    expect(estimate.alternateWbsTypeCodes.length).toBeGreaterThan(0);

    // Coverage
    const menu = {selectedItem: new ContextMenuCommand('spreadsheetRowCell.ClipboardCopy', 'Copy', new CommandRouter(), CellType.ColumnHeader)} as Menu;
    component.menuItemClicked(menu);
    menu.selectedItem.name = 'spreadsheetRowCell.ClipboardCut';
    menu.selectedItem.caption = 'Cut';
    component.menuItemClicked(menu);
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });
});

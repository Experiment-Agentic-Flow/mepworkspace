// This file was TOO long!!!
// import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
// import { RouterTestingModule } from '@angular/router/testing';
// import { ActivatedRoute, Router } from '@angular/router';
// import { FormsModule } from '@angular/forms';
// import { HttpClientModule } from '@angular/common/http';
// import { StoreModule, Store } from '@ngrx/store';
// import { WjFlexGrid, WjFlexGridColumn, WjFlexGridCellTemplate } from '@grapecity/wijmo.angular2.grid';
// import { WjMenu, WjContextMenu } from '@grapecity/wijmo.angular2.input';
// import { TranslocoTestingModule, TranslocoService } from '@ngneat/transloco';
// import { EMPTY, of, throwError } from 'rxjs';
// import { MockComponent, MockService } from 'ng-mocks';
// import { EstimateComponent, PtbItemNames } from './estimate.component';
// // Long path
// import {
//   Variable,
//   Formula,
//   FormulaResult
// } from '@hcworkspace/ecui/shared/formulas/model';
// import {
//   SystemwbsesFacade,
//   CostLibrariesFacade,
//   CostLibraryConfig,
//   DuplicateImage,
//   AssembliesFacade,
//   CostCategory,
// } from '@hcworkspace/ecui/shared/cost-library/data-access';
// import { ItemDto, CostLibraryItemService } from '@hcworkspace/ecui/shared/cost-library/data-access';
// import { UnitRepository, UnitsFacade } from '@hcworkspace/ecui/shared/units/data-access';
// import {
//   EstimateService,
//   EstimatesFacade,
//   MEPEstimateDto,
//   EstimateItemService,
//   SharedEstimateService,
//   BrowserListItem,
//   EstimateItemsFacade,
// } from '@hcworkspace/ecui/shared/estimates/data-access';
// import { CosttypeService, CostTypeDto } from '@hcworkspace/ecui/shared/cost-types/data-access';
// import { StateService } from '../../application-services/state.service';
// import { EstimateInfoComponent } from './estimate-info/estimate-info.component';
// import { WbsCreateComponent } from 'libs/ecui/shared/work-breakdown-structures/feature/src/lib/containers/wbs-create/wbs-create.component';
// import { EstimateWbsComponent } from './estimate-wbs/estimate-wbs/estimate-wbs.component';
// //import { ChooseBoxComponent, ChoiceSelected } from '../estimate/choose-box/choose-box.component';
// import { ChangeMethod, DataType, ChangeType, RepositoryById, CanvasLink } from '@hcworkspace/ecui/utils-common';
// import { ProjectViewService } from '@hcworkspace/ecui/shared/projects/data-access';
// import {
//   WbsService,
//   WbsTypeService,
//   WbsTypeDto,
//   WbsTypeClients,
//   WbsDto,
// } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
// import { TestHelper } from 'libs/ecui/utils-common/src/lib/test/test-helper';
// import { FormulaRepository, AssemblyFormulaRepository } from '@hcworkspace/ecui/shared/formulas/data-access';
// import { UnitDto, UnitTypeDto } from '@hcworkspace/ecui/shared/units/data-access';
// import { CostType, ItemExplorerComponent, SharedEstimatesFeatureModule, TypeId } from '@hcworkspace/ecui/shared/estimates/feature';
// import {
//   Estimate,
//   EstimateItem,
//   CostItem,
//   EstimateItemParentFooter,
//   EstimateItemGroupRow,
// } from '../../..';
// import { TotalsPageItem, TotalsPageItemType, MarkupCalcType } from '../../data/totalspageitem';
// import { TotalsPageRowItem, TotalsPageRowItemType } from '../../data/totalspagerowitem';
// import { EstimateFieldsLoader } from '../../data/EstimateFieldsLoader';
// import {
//   UiCommonModule,
//   ViewInfoKeys,
//   ViewInfoType,
//   ViewRow,
//   ViewSortInfo,
//   ViewState,
//   TwineSpreadsheetModule,
//   EditingViewSortInfo,
//   FindCommandNames,
//   ViewInfo,
//   ViewColumnInfo,
//   ChooseBoxComponent,
//   ChoiceSelected,
//   //WbsTypeNotifier,
//   KeyboardEventKey,
//   GridOptions,
//   SpreadsheetComponent
// } from '@hcworkspace/ecui/ui-common';

// import {
//   ItemFormItemRowComponent,
//   ItemFormCostRowComponent,
//   ItemFormGrandRowComponent,
//   AddEstimateItemComponent,
//   UserAppSettingManager,
// } from '@hcworkspace/ecui/shared/components';
// import { By } from '@angular/platform-browser';
// import { FormatDatePipe } from 'libs/ecui/utils-common/src/lib/components/pipes/format-date.pipe';
// import { WbsHierarchy } from '../../data/WbsHierarchy';
// import { WbsType } from '../../data/WbsType';
// import { WbsItem } from '../../data/WbsItem';

// import { estWbsAlterTests } from './est-wbs-alt.spec';
// import { AssemblyFormulaRepositoryStub } from 'libs/ecui/shared/formulas/data-access/src/lib/services/assemblyformula-repository.spec';
// import { CostLibraryAssemblyServiceStub } from 'libs/ecui/shared/cost-library/data-access/src/lib/services/costlibraryassembly.service.spec';
// import { CostLibrariesFacadeStub } from 'libs/ecui/shared/cost-library/data-access/src/lib/+state/costlibraries/costlibraries.facade.spec';
// import { CostTypeServiceStub } from 'libs/ecui/shared/cost-types/data-access/src/lib/services/costtypes.service.spec';
// import { KeyQuantityTypeServiceStub } from 'libs/ecui/shared/keyquantitytypes/data-access/src/lib/services/keyquantitytype.service.spec';
// import { EstimatesFacadeStub } from 'libs/ecui/shared/estimates/data-access/src/lib/+state/estimates.facade.spec';
// import { EstimateItemServiceStub } from 'libs/ecui/shared/estimates/data-access/src/lib/services/estimate-items.service.spec';
// import { EstimateItemHistoryServiceStub } from 'libs/ecui/shared/estimates/data-access/src/lib/services/estimate-item-history.service.spec';
// import { EstimateTotalsServiceStub } from 'libs/ecui/shared/estimates/data-access/src/lib/services/estimatetotals.service.spec';
// import { FormulaEngineServiceStub } from 'libs/ecui/shared/formula-engine/data-access/src/lib/services/formula-engine.service.spec';
// import { FormulaServiceStub } from 'libs/ecui/shared/formulas/data-access/src/lib/services/formula.service.spec';
// import { FormulaRepositoryStub } from 'libs/ecui/shared/formulas/data-access/src/lib/services/formula-repository.spec';
// import { SystemWbsesFacadeStub } from 'libs/ecui/shared/cost-library/data-access/src/lib/+state/systemwbses/systemwbses.facade.spec';
// import { UnitServiceStub } from 'libs/ecui/shared/units/data-access/src/lib/services/units.service.spec';
// import { WbsServiceStub } from 'libs/ecui/shared/work-breakdown-structures/data-access/src/lib/services/wbs.service.spec';
// import { WbsTypeServiceStub } from 'libs/ecui/shared/work-breakdown-structures/data-access/src/lib/services/wbstype.service.spec';
// import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
// import {
//   TakeoffCalculatorComponent,
//   TakeoffCalculatorResult,
//   TakeoffCalculatorService,
//   TakeoffCalculatorState,
//   TakeoffCalculatorMessageKey,
//   TakeoffVariable,
// } from '@hcworkspace/ecui/shared/takeoff-calculator/feature';
// import { StateService as EcuiUiCommonStateService } from 'libs/ecui/ui-common/src/lib/application-services/state.service';
// import { MultiWindowService } from 'ngx-multi-window';
// import { ChooseCrewComponent, SharedLabEqDbFeatureModule } from '@hcworkspace/ecui/shared/labor-equip-databases/feature';
// import { LabEqDbsFacadeStub, LaborEquipDatabasesConfig, SharedLabEqDbDataAccessModule } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
// import { EffectsModule } from '@ngrx/effects';
// import { FormulasModule } from '@hcworkspace/ecui/shared/formulas/feature';
// import { DatabaseServiceStub } from "libs/ecui/shared/labor-equip-databases/data-access/src/lib/services/databases.service";
// import { LabEqTradeServiceStub } from "libs/ecui/shared/labor-equip-databases/data-access/src/lib/services/labeqtrade.service";
// import { CrewServiceStub } from "libs/ecui/shared/labor-equip-databases/data-access/src/lib/services/crew.service";
// import { RateTableServiceStub } from "libs/ecui/shared/labor-equip-databases/data-access/src/lib/services/ratetable.service";
// import { WbsHierarchyNotifier, WbsItemNotifier, WbsTypeNotifier } from "@hcworkspace/ecui/shared/work-breakdown-structures/feature";
// import { Pass } from "../../data/pass";
// import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

// const unitTypeDto = new UnitTypeDto('1', 'unitTypeName');
// let messageSpy;

// function createUnitDto(code: string, name: string, unitTypeId?: string) {
//   const dto = new UnitDto();
//   dto.code = code;
//   dto.name = name;
//   dto.unitTypeId = unitTypeId;
//   return dto;
// }

// const repositoryByKeyForUnits = UnitRepository.loadFromUnitsAndTypes(
//   [createUnitDto('unitCode', 'unitName', unitTypeDto.id), createUnitDto('m', 'Meter'), createUnitDto('ft', 'Feet')],
//   [unitTypeDto],
//   'Number'
// );



// export async function estCompBeforeEachAsync() {
//   const featureFlagsApiStub = {
//     get featureFlagData$() {
//       return of({ Twine_Estimate: true, Twine_CostLib: true, Twine_WIP: true, Twine_LaborRate: true });
//     },
//     get flagsLoaded$() {
//       return of(true);
//     },
//   };
//   const estimateServiceStub = <any>{
//     getById(id: string) {
//       return of({ id: id });
//     },
//     update(dto: any) {
//       return of(dto);
//     },
//   };
//   const projectViewServiceStub = <any>{
//     getForProject(id: string) {
//       return of([]);
//     },
//   };
//   const unitRepositoryStub = <any>{
//     // loadFromUnitsAndTypes: () => {
//     //   return new RepositoryByKey<UnitWithCode>("code");
//     // },
//     getRepositoryByKey: () => {
//       return repositoryByKeyForUnits;
//     },
//     getUnits: () => {
//       return of([]);
//     },
//     getBaseLengthUnit: () => { 
//       return "ft";
//     },
//     getBaseAreaUnit: () => { 
//       return "sqft";
//     },    
//     doUnitConversion: (num: number, unit1: string, unit2: string, ) => {
//       return num*2;
//     }
//   };
//   const navigationFacadeStub = {
//     setIsSidebarExpanded() {},
//   };
//   const stateServiceStub = <any>{
//     get userSettings$() {
//       return of({ value: { addItemsToEstimateBrowser: undefined, settings: {} } });
//     },
//     saveUserSettings: () => {},
//     clearSelectedAnnotationGroup: () => {},
//     unlinkTakeoffs: (unlinkTakeoffIds) => {}
//   };

//   const estimateItemFacadeStub = <any>{
//     selectEstimateItem() {},
//     clearEstimateItemsState() {},
//   };

//   const unitsFacadeStub = <any>{
//     loadAllUnitOfMeasureAndMetadata() {},
//   };

//   const costLibraryItemServiceStub = <any>{
//     uploadImage(formData: FormData) {},
//     duplicateImage(items: DuplicateImage) {
//       return of({ items: undefined });
//     },
//     getItemsByIds() {
//       return of([]);
//     },
//   };

//   const userAppSettingManagerStub = <any>{
//     getSettingByKeys(key) {
//       return of();
//     },

//     setSettingByKeys(value, key) {
//     },

//     getSettings() {
//       return of({})
//     }
//   }

//   const assembliesFacadeStub = <any>{
//     get allAssemblies$() {
//       return of([]);
//     },
//     get error$() {
//       return of("error");
//     },
//     loadAllAssemblies: (value: any) => { },
//     clearAssemblyError() { }
//   };

//   const multiWindowService = MockService(MultiWindowService);
//   const knownWindow = { id: '1', name: '1', heartbeat: 1, stalled: true, self: false };
//   const windows = [
//     {
//       heartbeat: 1652242443509,
//       id: 'h61y4r1zgorse',
//       name: '1',
//       self: false,
//       stalled: false,
//     },
//   ];
//   spyOn(multiWindowService, 'onWindows').and.returnValue(of([knownWindow]));
//   spyOn(multiWindowService, 'getKnownWindows').and.returnValue(windows);
//   const message = {
//     messageId: '1',
//     sendTime: 1,
//     senderId: '',
//     event: 'AddNewEstimateItem',
//     recipientId: '12',
//     type: 0,
//     data: { costLibraryItemId: '1', costCenterId: '1', costLibraryId: '1' },
//   };
//   messageSpy = spyOn(multiWindowService, 'onMessage').and.returnValue(of(message));

//   let takeoffCalculatorService: TakeoffCalculatorService;
//   takeoffCalculatorService = MockService(TakeoffCalculatorService);
//   takeoffCalculatorService.changes$ = EMPTY;

//   await TestBed.configureTestingModule({
//     imports: [
//       SharedEstimatesFeatureModule,
//       RouterTestingModule,
//       FormsModule,
//       HttpClientModule,
//       UiCommonModule,
//       TwineSpreadsheetModule,
//       StoreModule.forRoot({}),
//       TranslocoTestingModule.forRoot({
//         langs: { en: {} },
//         translocoConfig: {
//           availableLangs: ['en'],
//            defaultLang: 'en',
//         }
//       }),
//       FormulasModule,
//       SharedLabEqDbDataAccessModule.forRoot(new LaborEquipDatabasesConfig()),
//       SharedLabEqDbFeatureModule,
//       EffectsModule.forRoot([]),
//       ],
//     declarations: [
//       FormatDatePipe,
//       EstimateComponent,
//       WjMenu,
//       WjContextMenu,
//       WjFlexGrid,
//       WjFlexGridColumn,
//       WjFlexGridCellTemplate,
//       EstimateInfoComponent,
//       WbsCreateComponent,
//       EstimateWbsComponent,
//       ChooseBoxComponent,
//       ChooseCrewComponent,
//       ItemExplorerComponent,
//       ItemFormItemRowComponent,
//       ItemFormCostRowComponent,
//       ItemFormGrandRowComponent,
//       MockComponent(AddEstimateItemComponent),
//       MockComponent(TakeoffCalculatorComponent),
//       MockComponent(SpreadsheetComponent)
//     ],
//     providers: [
//       { provide: Store },
//       { provide: CostLibraryConfig, useValue: {} },
//       { provide: ActivatedRoute, useValue: { params: of({ projectId: '1' }) } },
//       { provide: NavigationFacade, useFactory: () => navigationFacadeStub },
//       { provide: StateService, useFactory: () => stateServiceStub },
//       { provide: EcuiUiCommonStateService, useFactory: () => stateServiceStub },
//       { provide: EstimateService, useFactory: () => estimateServiceStub },
//       { provide: FeatureFlagsApi, useFactory: () => featureFlagsApiStub },
//       { provide: ProjectViewService, useFactory: () => projectViewServiceStub },
//       { provide: UnitRepository, useFactory: () => unitRepositoryStub },
//       { provide: EstimateItemsFacade, useFactory: () => estimateItemFacadeStub },
//       { provide: TakeoffCalculatorService, useFactory: () => takeoffCalculatorService },
//       { provide: MultiWindowService, useValue: multiWindowService },
//       { provide: UnitsFacade, useFactory: () => unitsFacadeStub },
//       { provide: CostLibraryItemService, useFactory: () => costLibraryItemServiceStub },
//       { provide: UserAppSettingManager, useFactory: () => userAppSettingManagerStub },
//       { provide: AssembliesFacade, useFactory: () => assembliesFacadeStub },
//       //{ provide: LabEqDbsFacade, useFactory: () => labEqDbsFacadeStub },
//       LabEqDbsFacadeStub.provide(),
//       AssemblyFormulaRepositoryStub.provide(),
//       CostLibrariesFacadeStub.provide(),
//       CostLibraryAssemblyServiceStub.provide(),
//       CostTypeServiceStub.provide(),
//       KeyQuantityTypeServiceStub.provide(),
//       EstimatesFacadeStub.provide(),
//       EstimateItemHistoryServiceStub.provide(),
//       EstimateItemServiceStub.provide(),
//       EstimateTotalsServiceStub.provide(),
//       FormulaServiceStub.provide(),
//       FormulaEngineServiceStub.provide(),
//       FormulaRepositoryStub.provide(),
//       SystemWbsesFacadeStub.provide(),
//       UnitServiceStub.provide(),
//       WbsTypeServiceStub.provide(),
//       WbsServiceStub.provide(),      
//       DatabaseServiceStub.provide(),
//       LabEqTradeServiceStub.provide(),
//       CrewServiceStub.provide(),
//       RateTableServiceStub.provide(),
//     ],
//   }).compileComponents();
// }

// export function setupGrid(component: EstimateComponent) {
//   const estimate = new MEPEstimateDto();
//   estimate.id = '1';
//   estimate.name = 'test';

//   const esSvc = TestBed.inject(EstimateService);
//   spyOn(esSvc, 'getById').and.returnValue(of(estimate) as any);
//   let result: EstimateItem[] = [];
//   result = new Array<EstimateItem>();
//   const eiSvc = TestBed.inject(EstimateItemService);
//   spyOn(eiSvc, 'getByEstimateId').and.returnValue(of(result) as any);

//   // Haven't figured out the right way. Now deleting an EI will give you strange "addNewItem Result"!
//   const adds = [];
//   const temp1 = [{} as any];
//   eiSvc.add(temp1[0]).subscribe((result) => {
//     adds.push(result);
//   });

//   const deletes = [];
//   const temp2 = [{} as any];
//   eiSvc.delete(temp2[0]).subscribe((result) => {
//     deletes.push(result);
//   });

//   // REQUIRED or VS will have null grid wrapper
//   component.spreadsheet.initializeGrid();
//   component.gotEstimate(estimate.id);
// }

// export function setupRows(numRows: number, component: EstimateComponent) {
//   const estimateItems: EstimateItem[] = [];

//   for (let i = 1; i <= numRows; i++) {
//     const ei = new EstimateItem(component.estimate, 'ei' + i);
//     ei.description = 'Item ' + i;
//     estimateItems.push(ei);
//   }

//   // Add rows
//   component.transition.addEstimateItems(component.estimate, estimateItems);
//   component.transition.refreshGridAfterAddingItems(estimateItems[0].id);
// }

// fdescribe('EstimateComponent', () => {
//   let component: EstimateComponent;
//   let fixture: ComponentFixture<EstimateComponent>;
//   let getActiveViewRecSpy: jasmine.Spy;

//   const takeoffCalculatorComponent = jasmine.createSpyObj('TakeoffCalculatorComponent', ['takeoffCalculator']);

//   beforeEach(async() => {
//     await estCompBeforeEachAsync();
//   });

//   beforeEach(() => {
//     EstimateFieldsLoader.translation = TestBed.inject(TranslocoService);
//     fixture = TestBed.createComponent(EstimateComponent);
//     component = fixture.componentInstance;

//     // TODO: Refactor these
//     const estimate = new Estimate('', '');
//     const estimateItem = new EstimateItem(estimate, '1');
//     estimateItem.estimate.units = repositoryByKeyForUnits;
//     //estimateItem.canvasLinks = {};
//     const viewState = TestBed.inject(ViewState);
//     getActiveViewRecSpy = spyOn(viewState, 'getActiveViewRec');
//     getActiveViewRecSpy.and.returnValue(estimateItem as EstimateItem);

//     // But not this, which is required
//     fixture.detectChanges();
//   });

//   it('should create', () => {
//     expect(component).toBeTruthy();
//     expect(component.editEstimateDialogStyle).toBeTruthy();
//     expect(component.chooseModalStyle).toBeTruthy();
//     expect(component.estimateIsBatchAdding).toBeFalsy();
//     component.onFocus(undefined);
//   });

//   it('initialize', () => {
//     component.viewInfoLoader.setDefaultViewId('none');
//     component.initialize();

//     expect(component.selectedEstimateViewId).toBe(ViewInfoKeys.Takeoff);
//     expect(component.views.length).toBe(10);
//     expect(component.views.filter((v) => v.type === ViewInfoType.TrimbleSupplied).length).toBe(10);
//     expect(component.views[0].id).toBe(ViewInfoKeys.Takeoff);
//     expect(component.views[0].type).toBe(ViewInfoType.TrimbleSupplied);

//     component.mepEst = new MEPEstimateDto();
//     component.mepEst.projectId = '1';
//     component.initialize();
//     expect(component.estimate).toBeDefined();

//     spyOn(component.viewInfoLoader.projectViewService, 'getForProject').and.returnValue(throwError('error') as any);
//     component.initialize();

//     expect(component.changeHelper.groups).toBeDefined();
//   });

//   it('gotEstimate', fakeAsync(() => {
//     const ctMat = new CostTypeDto();
//     ctMat.name = 'Material';
//     ctMat.code = 'Material';
//     ctMat.id = '1';

//     const ctSvc = TestBed.inject(CosttypeService);
//     const spy1 = spyOn(ctSvc, 'getAllCostTypes').and.returnValue(of([ctMat]) as any);

//     const wtSrv = TestBed.inject(WbsTypeService);
//     const spy2 = spyOn(wtSrv, 'get').and.returnValue(of([]) as any);

//     const wiSvc = TestBed.inject(WbsService);
//     const spy3 = spyOn(wiSvc, 'get').and.returnValue(of([]) as any);

//     const estimate = new MEPEstimateDto();
//     estimate.id = '1';
//     estimate.name = 'test';
//     estimate.createdDate = new Date();
//     estimate.modifiedDate = null;
//     estimate.customPayload = '{"projectSize":"3000","unitId":"m2"}';

//     const esSvc = TestBed.inject(EstimateService);
//     const spy4 = spyOn(esSvc, 'getById').and.returnValue(of(estimate) as any);

//     const ci1 = new CostItem(estimate.id, '1');

//     const item = new EstimateItem(estimate.id, '1');
//     item.costs = {};
//     item.costs[ctMat.code] = ci1;
//     // For bad item
//     //JSON.stringify('itemDescription');

//     let result: EstimateItem[] = [];
//     result = new Array<EstimateItem>();
//     result.push(item);

//     const eiSvc = TestBed.inject(EstimateItemService);
//     const spy5 = spyOn(eiSvc, 'getByEstimateId').and.returnValue(of(result) as any);

//     // ugghhh
//     component.viewState.noWaitForGrid = true;

//     component.gotEstimate(estimate.id);
//     tick(1000);
//     expect(spy1).toHaveBeenCalled();
//     expect(spy2).toHaveBeenCalled();
//     expect(spy3).toHaveBeenCalled();
//     expect(spy4).toHaveBeenCalled();
//     expect(spy5).toHaveBeenCalled();

//     expect(component.estimateIsLoading).toBeFalsy();
//     expect(component.estimate).toBeDefined();
//     expect(component.estimate.id).toBe(estimate.id);
//     expect(component.estimate.name).toBe('test');

//     expect(component.estimate.info).toBeDefined();
//     expect(component.estimate.info.projectUnit).toBe('m2');
//   }));

//   it('doProcessAddedEstimateItems', () => {
//     component.doProcessAddedEstimateItems([]);

//     const meDto = new MEPEstimateDto();
//     meDto.id = '1';
//     meDto.name = 'test';
//     meDto.projectId = '1';
//     const esSvc = TestBed.inject(EstimateService);
//     spyOn(esSvc, 'getById').and.returnValue(of(meDto) as any);

//     const result: any = {};
//     const eiSvc = TestBed.inject(EstimateItemService);
//     spyOn(eiSvc, 'getByEstimateId').and.returnValue(of(result) as any);
//     //const spy = spyOn(eiSvc, 'batchaddOldTakeoffService').and.returnValue(of() as any);

//     component.gotEstimate('1');

//     const estimateItems: EstimateItem[] = [new EstimateItem(component.estimate, 'ei1')];

//     component.doProcessAddedEstimateItems(estimateItems);

//     // expect(spy).not.toHaveBeenCalled();
//     //expect(mepEstimateDto.modifiedDate).toBeDefined();

//     estimateItems[0].assemblyHeaderId = '1';
//     estimateItems[0].childItems.push(new EstimateItem(component.estimate, 'test'));
//     const itemService = TestBed.inject(CostLibraryItemService);
//     const itemServiceSpy = spyOn(itemService, 'duplicateImage');
//     const itemSpy = itemServiceSpy.and.returnValue(
//       of([
//         {
//           id: estimateItems[0].id,
//           exisitingImageId: estimateItems[0].imageId,
//           imageName: estimateItems[0].imageName,
//           newImageId: '456',
//         },
//       ]) as any
//     );
//     component.doProcessAddedEstimateItems(estimateItems);
//     expect(itemSpy).not.toHaveBeenCalled();

//     estimateItems[0].imageId = '123';
//     estimateItems[0].imageName = 'Image1';
//     estimateItems[0].assemblyHeaderId = undefined;
//     component.doProcessAddedEstimateItems(estimateItems);
//     expect(itemSpy).toHaveBeenCalled();

//     const errorSpy = itemServiceSpy.and.returnValue(throwError('error') as any);
//     component.doProcessAddedEstimateItems(estimateItems);
//     expect(errorSpy).toHaveBeenCalled();

//     // Coverage for undo/redo
//     component.onToolbarButton('undo');
//     fixture.detectChanges();
//     component.onToolbarButton('redo');
//   });

//   it('Can parse estimate ID from project router', () => {
//     const router = TestBed.inject(Router);
//     spyOnProperty(router, 'url').and.returnValue('/projects/1/estimates/2/wbs' as any);

//     const eid = component.parseEstimateIdFromRouter();
//     expect(eid).toBe('2');
//     expect(component.estimatesUrl).toBe('/projects/1/estimates');
//   });

//   it('should show delete option when user click on a single cell', () => {
//     setupGrid(component);

//     const ei = new EstimateItem(component.estimate, 'ei1');
//     ei.code = '10';
//     ei.description = 'U210';
//     component.transition.addEstimateItems(component.estimate, [ei]);
//     component.transition.refreshGridAfterAddingItems(ei.id);

//     // Select and delete 1 cell (description)
//     component.viewState.setSelectionToCell(0, 1);
//     expect(component.queryDelete()).toBeTruthy();
//     expect(component.executeDelete()).toBeTruthy();
//   });

//   it('should display add item modal popup', () => {
//     // Show w/ attributeWbsTypeIds
//     component.estimate.info.attributeWbsTypeIds = ['wt1'];
//     const spy1 = spyOn(component.estimateAddItemPopup, 'show');
//     component.showEstimateAddItemPopup();
//     fixture.detectChanges();

//     const addEstimateComponent = fixture.debugElement.query(By.directive(AddEstimateItemComponent));
//     const addEstimateSelector = fixture.debugElement.query(By.css('twineworkspace-add-estimate-item'));

//     expect(addEstimateComponent).toBeTruthy();
//     expect(addEstimateSelector).toBeTruthy();
//     expect(spy1).toHaveBeenCalled();
//     expect(component.showAddItemScreen).toBeTruthy();
//     expect(component.attributeWbsTypeIds.length).toBe(1);

//     // Cancel to hide
//     component.closeEstimateAddItemPopup([undefined, undefined], false);

//     // Show w/o attributeWbsTypeIds
//     component.estimate.info.attributeWbsTypeIds = undefined;
//     component.showEstimateAddItemPopup();
//     expect(component.attributeWbsTypeIds.length).toBe(0);

//     const itemDto = new ItemDto();
//     itemDto.id = 'ei1';
//     // Set itemDto before code
//     itemDto.code = '10:0001';

//     // Requires ids
//     const item1 = BrowserListItem.createFromItemDto(itemDto, '').toAddEstimateTakeoffItem();

//     // Hide it
//     component.estimate = new Estimate('test', 'test');
//     const spy2 = spyOn(component.estimateAddItemPopup, 'hide');

//     component.closeEstimateAddItemPopup([[item1], ['wt1']], true);
//     expect(spy2).toHaveBeenCalled();

//     component.estimateAddItemPopup = undefined;
//     component.showEstimateAddItemPopup();
//     expect(spy1).toHaveBeenCalled();

//     component.closeEstimateAddItemPopup([[item1], ['wt1']], true);
//     expect(spy2).toHaveBeenCalled();
//   });

//   xit('should add takeoffqty result value to estimate grid takeoffqty cell for normal item', () => {
//     component.estimate = new Estimate('1', 'test');
//     component.estimate.typeId = '2';
//     const item = new EstimateItem('1', '3');
//     item.takeoffQuantity = 5;
//     item.takeoffUnit = 'acre';
//     component.takeoffCalculatorEstimateItem = item;
//     component.takeoffCalculator = takeoffCalculatorComponent;
//     component.takeoffCalculator.takeoffCalculatorState = new TakeoffCalculatorState(undefined, undefined, undefined);
//     component.takeoffCalculator.takeoffCalculatorState.result = new FormulaResult();

//     component.takeoffCalculator.takeoffCalculatorState.result.unit = 'acre';

//     const resultValue = new TakeoffCalculatorResult();
//     resultValue.results = [ {value: 11, name: "", id: "", unit: "acre"}];
//     resultValue.values = [];

//     let doUnitConversionSpy = spyOn(component.unitRepository, 'doUnitConversion').and.returnValue(resultValue.results[0].value);

//     component.applyTakeoffCalculatorResult(resultValue, ChangeMethod.AddQuantity);

//     expect(doUnitConversionSpy).toHaveBeenCalledWith(resultValue.results[0].value, component.takeoffCalculator.takeoffCalculatorState.result.unit, item.takeoffUnit);
//     expect(component.takeoffCalculator.takeoffCalculatorState.result.value).toBe(11);
//     expect(component.takeoffCalculatorEstimateItem.takeoffQuantity).toBe(16);
//   });

//   it('should subtract takeoffqty result value to estimate grid takeoffqty cell for Assembly header item', () => {
//     component.estimate = new Estimate('1', 'test');
//     component.estimate.typeId = '2';
//     const item = new EstimateItem('1', '3');
//     item.takeoffQuantity = 5;
//     item.takeoffUnit = 'acre';
//     component.takeoffCalculatorEstimateItem = new EstimateItem('1', '2');
//     component.takeoffCalculatorEstimateItem.isAssemblyHeader = true;
//     component.takeoffCalculatorEstimateItem.childItems = [item];

//     component.takeoffCalculator = takeoffCalculatorComponent;
//     component.takeoffCalculator.takeoffCalculatorState = new TakeoffCalculatorState(undefined, undefined, undefined);
//     component.takeoffCalculator.takeoffCalculatorState.assemblyMemberCalculationResults = [new FormulaResult()];
//     component.takeoffCalculator.takeoffCalculatorState.assemblyMemberCalculationResults[0].value = 6;
//     component.takeoffCalculator.takeoffCalculatorState.assemblyMemberCalculationResults[0].unit = 'sqft';
//     component.takeoffCalculator.takeoffCalculatorState.result = new FormulaResult();
//     component.takeoffCalculator.takeoffCalculatorState.result.unit = 'acre';

//     const resultValue = new TakeoffCalculatorResult();
//     resultValue.results = [ {value: 11, name: "", id: "", unit: "acre"}];
//     resultValue.values = [];

//     component.applyTakeoffCalculatorResult(resultValue, ChangeMethod.SubtractQuantity);
//     expect(component.takeoffCalculatorEstimateItem.isAssemblyHeader).toBe(true);
//   });

//   it('should not allow to add takeoffqty result value to estimate grid takeoffqty cell if got error on update item takeoff qty', () => {
//     component.estimate = new Estimate('1', 'test');
//     component.estimate.typeId = '2';
//     const item = new EstimateItem('1', '3');
//     item.takeoffQuantity = 5;
//     item.takeoffUnit = 'acre';
//     component.takeoffCalculatorEstimateItem = new EstimateItem('1', '2');
//     component.takeoffCalculatorEstimateItem.isAssemblyHeader = true;
//     component.takeoffCalculatorEstimateItem.childItems = [item];

//     component.takeoffCalculator = takeoffCalculatorComponent;
//     component.takeoffCalculator.takeoffCalculatorState = new TakeoffCalculatorState(undefined, undefined, undefined);
//     component.takeoffCalculator.takeoffCalculatorState.assemblyMemberCalculationResults = [new FormulaResult()];
//     component.takeoffCalculator.takeoffCalculatorState.assemblyMemberCalculationResults[0].value = 6;
//     component.takeoffCalculator.takeoffCalculatorState.assemblyMemberCalculationResults[0].unit = 'sqft';
//     component.takeoffCalculator.takeoffCalculatorState.result = new FormulaResult();
//     component.takeoffCalculator.takeoffCalculatorState.result.unit = 'acre';

//     const resultValue = new TakeoffCalculatorResult();
//     resultValue.results = [ {value: 11, name: "", id: "", unit: ""}];
//     resultValue.values = [];

//     const updateItemTakeoffQtySpy = spyOn(component, 'updateItemTakeoffQty').and.throwError('error');
//     component.applyTakeoffCalculatorResult(resultValue, ChangeMethod.AddQuantity);
//     expect(updateItemTakeoffQtySpy).toHaveBeenCalled();
//   });

//   it('should not allow to add takeoffqty result value to estimate grid takeoffqty cell if estimate item is undefined', () => {
//     component.takeoffCalculatorEstimateItem = undefined;
//     const resultValue = new TakeoffCalculatorResult();
//     resultValue.results = [ {value: 11, name: "", id: "", unit: ""}];
//     resultValue.values = [];

//     const updateItemTakeoffQtySpy = spyOn(component, 'updateItemTakeoffQty').and.throwError('error');
//     component.applyTakeoffCalculatorResult(resultValue, ChangeMethod.AddQuantity);
//     expect(updateItemTakeoffQtySpy).not.toHaveBeenCalled();
//   });

//   it('clear deleted WbsType', () => {
//     let estimate = new Estimate('21', 'test 1');
//     const wbsType = new WbsType('1', '1', 'test', 'code');
//     const wbsHierarchy = new WbsHierarchy('1', '1', 'test', 'code');

//     wbsType.wbsHierarchyId = wbsHierarchy.id;
//     wbsHierarchy.wbsTypes = [wbsType];
//     estimate.wbsTypes.add(wbsType);

//     const stub = TestBed.inject(SystemwbsesFacade);
//     component.estimate = estimate;
//     const spy = spyOnProperty(stub, 'deletedWbsType$', 'get').and.returnValue(of('1') as any);
//     component.ngOnInit();
//     expect(spy).toHaveBeenCalled();
//     fixture.detectChanges();
//   });

//   it('change view while selected wbs got deleted', () => {
//     let estimate = new Estimate('21', 'test 1');
//     const wbsType = new WbsType('1', '1', 'test', 'code');
//     const wbsHierarchy = new WbsHierarchy('1', '1', 'test', 'wbs_name');

//     wbsType.wbsHierarchyId = wbsHierarchy.id;
//     wbsType.wbsHierarchy = wbsHierarchy;
//     wbsHierarchy.wbsTypes = [wbsType];
//     estimate.wbsTypes.add(wbsType);

//     component.selectedEstimateViewId = 'wbs_name';
//     fixture.detectChanges();

//     const stub = TestBed.inject(SystemwbsesFacade);
//     component.estimate = estimate;
//     const spy = spyOnProperty(stub, 'deletedWbsType$', 'get').and.returnValue(of('1') as any);
//     component.ngOnInit();
//     expect(spy).toHaveBeenCalled();
//     expect(component.selectedEstimateViewId).toBe(ViewInfoKeys.Takeoff);
//   });

//   /*it('ngOnInit', () => {
//   //   let estimate = new EstimateDto()
//   //   const estimateFacade = TestBed.inject(EstimatesFacade);
//   //   const spy = spyOnProperty(estimateFacade, 'seletedEstimate$').and.returnValue(of(estimate));
//   //   component.ngOnInit();
//   //   expect(spy).toHaveBeenCalled();
//   //   fixture.detectChanges();

//   //   let error = new EstimateError('select', 'error');
//   //   const spy1 = spyOnProperty(estimateFacade, 'error$');
//   //   spy1.and.returnValue(of(error));
//   //   component.ngOnInit();

//   //   let addError = new EstimateError('add', 'error');
//   //   spy1.and.returnValue(of(addError));
//   //   component.ngOnInit();

//   //   let invalidError = new EstimateError('invalid', 'error');
//   //   spy1.and.returnValue(of(invalidError));
//   //   component.ngOnInit();

//   //   expect(spy1).toHaveBeenCalled();

//   //   component.data = [];
//   //   component.takeoffLoading = false;
//   //   let items = [new EstimateItemDto(), new EstimateItemDto()];
//   //   const estimateItemFacade = TestBed.inject(EstimateItemsFacade);
//   //   const spy2 = spyOnProperty(estimateItemFacade, 'selectedEstimateItems$');
//   //   spy2.and.returnValue(of({ auditList: items }))
//   //   component.ngOnInit();

//   //   expect(component.data.length).toBe(2);

//   //   spy2.and.returnValue(of({ auditList: undefined }))
//   //   component.ngOnInit();

//   //   expect(component.data.length).toBe(0);

//   //   const spy3 = spyOnProperty(estimateItemFacade, 'error$').and.returnValue(of(error));
//   //   component.ngOnInit();
//   //   expect(spy3).toHaveBeenCalled();
//   })*/

//   // it('error check in persist', () => {
//   //   const estimateItemFacade = TestBed.inject(EstimateItemsFacade);
//   //   const estimateFacade = TestBed.inject(EstimatesFacade);

//   //   let error1 = new EstimateError("add", 'error');
//   //   const estimateItemspy = spyOnProperty(estimateItemFacade, 'error$').and.returnValue(of(error1));
//   //   component.ngOnInit();
//   //   expect(estimateItemspy).toHaveBeenCalled();
//   //   fixture.detectChanges();

//   //   const estimateSpy = spyOnProperty(estimateFacade, 'error$').and.returnValue(of(error1));
//   //   component.ngOnInit();
//   //   expect(estimateSpy).toHaveBeenCalled();
//   //   fixture.detectChanges();
//   // });

//   // Column UTs
//   // it('should sort column on clicking Sort ColumnA-Z from Context Menu', () => {
//   //   let column_index = 2;
//   //   let isAscending = true;
//   //   component.sortColumn(column_index, isAscending);
//   //   expect(component.flexGrid.columns[column_index].currentSort).toBe('+');
//   // });

//   // it('should sort column on clicking Sort ColumnZ-A from Context Menu', () => {
//   //   let isAscending = false;
//   //   let column_index = 1;
//   //   component.sortColumn(column_index, isAscending);
//   //   expect(component.flexGrid.columns[column_index].currentSort).toBe('-');
//   // });

//   // it('get all cost types using facade in ngOninit()', () => {
//   //   const costType = new CostTypeDto();
//   //   const costTypesFacade = TestBed.inject(CosttypesFacade);
//   //   const costTypesSpy = spyOnProperty(costTypesFacade, 'allCosttypes$').and.returnValue(of([costType]));
//   //   component.ngOnInit();
//   //   expect(costTypesSpy).toHaveBeenCalled();
//   // })

//   it('calculate Height', () => {
//     const sorts = [
//       new ViewSortInfo(EstimateItem.typeId, 'code', 'Code', DataType.String),
//       new ViewSortInfo(EstimateItem.typeId, 'description', 'Description', DataType.String),
//     ];

//     const sort = EditingViewSortInfo.fromViewSortInfo(sorts[0]);
//     component.chipHelper.chipItems.push(sort);
//     component.chipListRow = undefined;
//     component.gridDiv = { nativeElement: { style: { height: '' } } };
//     component.ngAfterViewChecked();
//     expect(component.gridDiv.nativeElement.style.height).toBeDefined();

//     component.gridDiv = undefined;
//     component.calculateHeight();
//   });

//   /* TODO: fix
//   it('wbs Has Complete Path && find First Complete Path', () => {
//     const estimate = new Estimate('test', 'test');
//     EstimateDataSource.buildMockEstimate(estimate);
//     const wbses = estimate.wbsItems.getAll();
//     const Types = estimate.wbsTypes.getAll();

//     expect(component.wbsHasCompletePath(wbses[0], Types)).toBeFalsy();
//     expect(component.findFirstCompletePath(wbses[0], Types)).toBeUndefined();

//     wbses[0].wbsType = Types[Types.length - 1];
//     expect(component.findFirstCompletePath(wbses[0], Types)).toBeTruthy();

//     component.isChoosable = undefined;
//     wbses[0].wbsType = Types[1];
//     expect(component.findFirstCompletePath(wbses[0], Types)).toBeFalsy();
//   });*/

//   xit('should show deleted modal', () => {
//     const id = 'deleted-modal';
//     const helper = new TestHelper(fixture.debugElement);
//     helper.cantHaveIds([id]);

//     component.deleted = true;
//     fixture.detectChanges();
//     helper.mustHaveIds([id]);
//   });

//   function setupServices(eid: string) {
//     const estimate = new MEPEstimateDto();
//     estimate.id = eid;
//     estimate.name = 'test';

//     const esSvc = TestBed.inject(EstimateService);
//     spyOn(esSvc, 'getById').and.returnValue(of(estimate) as any);

//     // Create a hierarchy w/ 2 levels
//     const estWt = new WbsTypeDto();
//     estWt.name = 'Est WBS';
//     estWt.code = estWt.name.toIdentifier();
//     estWt.clientId = eid;
//     estWt.wbsTypeClient = WbsTypeClients.estimate;
//     estWt.id = '1';
//     // Don't set it
//     //estWt.rootWorkBreakDownTypeId = '0';

//     const lvl1 = new WbsTypeDto();
//     lvl1.name = 'Level 1';
//     lvl1.code = estWt.code + '#1';
//     lvl1.clientId = eid;
//     lvl1.wbsTypeClient = WbsTypeClients.estimate;
//     lvl1.id = '2';
//     lvl1.parentWorkBreakDownTypeId = estWt.id;

//     const lvl2 = new WbsTypeDto();
//     lvl2.name = 'Level 2';
//     lvl2.code = estWt.code + '#2';
//     lvl2.clientId = eid;
//     lvl2.wbsTypeClient = WbsTypeClients.estimate;
//     lvl2.id = '3';
//     lvl2.parentWorkBreakDownTypeId = lvl1.id;

//     const lvl3 = new WbsTypeDto();
//     lvl3.name = 'Level 3';
//     lvl3.code = estWt.code + '#3';
//     lvl3.clientId = eid;
//     lvl3.wbsTypeClient = WbsTypeClients.estimate;
//     lvl3.id = '4';
//     lvl3.parentWorkBreakDownTypeId = lvl2.id;

//     const wtSvc = TestBed.inject(WbsTypeService);
//     spyOn(wtSvc, 'get').and.returnValue(of([estWt, lvl1, lvl2, lvl3]) as any);

//     const wbs1 = new WbsDto();
//     wbs1.name = 'D1';
//     wbs1.code = '100';
//     wbs1.id = '1';
//     wbs1.workBreakDownTypeId = lvl1.id;

//     const wbs2 = new WbsDto();
//     wbs2.name = 'D2';
//     wbs2.code = '200';
//     wbs2.id = '2';
//     wbs2.workBreakDownTypeId = lvl2.id;
//     wbs2.parentWorkBreakDownId = wbs1.id;

//     const wbs3a = new WbsDto();
//     wbs3a.name = 'D3A';
//     wbs3a.code = '301';
//     wbs3a.id = '3';
//     wbs3a.workBreakDownTypeId = lvl3.id;
//     wbs3a.parentWorkBreakDownId = wbs2.id;

//     const wbs3b = new WbsDto();
//     wbs3b.name = 'D3B';
//     wbs3b.code = '302';
//     wbs3b.id = '4';
//     wbs3b.workBreakDownTypeId = lvl3.id;
//     wbs3b.parentWorkBreakDownId = wbs2.id;

//     const wbsSvc = TestBed.inject(WbsService);
//     spyOn(wbsSvc, 'get').and.returnValue(of([wbs1, wbs2, wbs3a, wbs3b]) as any);

//     const item = new EstimateItem(eid, '1');
//     const workBreakDownIds: { [wbsTypeCode: string]: string } = {};
//     workBreakDownIds[lvl2.code] = wbs3a.id;
//     item.costs = {};
//     item.workBreakDownIds = workBreakDownIds;

//     const result: EstimateItem[] = [];
//     result.push(item);
//     const eiSvc = TestBed.inject(EstimateItemService);
//     spyOn(eiSvc, 'getByEstimateId').and.returnValue(of(result) as any);
//   }

//   it('should Find items', () => {
//     setupGrid(component);
//     setupRows(20, component);
//     const descColIndex = component.spreadsheet.viewState.columns.findIndex((col) => col.fieldName === 'description');

//     component.viewState.setSelectionToCell(0, 0);
//     //component.setFocusOnSelectedCell(); //code coverage
//     component.findState.findLogic.setValueDirect('item 2'); //should find "Item 2" and "Item 20"
//     //const sel = {row: 0, col: 0};

//     component.executeCommand(FindCommandNames.FindNext);
//     let sel = component.viewState.getSelection();
//     expect(sel.range.row1).toBe(1); //the 2nd row: "Item 2"
//     expect(sel.range.column1).toBe(descColIndex); //the 3rd column is Description in the default "Takeoff" view

//     component.executeCommand(FindCommandNames.FindNext);
//     sel = component.viewState.getSelection();
//     expect(sel.range.row1).toBe(19); //the 20th row: "Item 20"
//     expect(sel.range.column1).toBe(descColIndex);

//     component.executeCommand(FindCommandNames.FindNext);
//     sel = component.viewState.getSelection();
//     expect(sel.range.row1).toBe(1); //should wrap around and find the 2nd row again: "Item 2"
//     expect(sel.range.column1).toBe(descColIndex);

//     component.executeCommand(FindCommandNames.FindPrevious);
//     sel = component.viewState.getSelection();
//     expect(sel.range.row1).toBe(19); //should wrap around backwards and find the 20th row again: "Item 20"
//     expect(sel.range.column1).toBe(descColIndex);

//     component.executeCommand(FindCommandNames.FindPrevious);
//     sel = component.viewState.getSelection();
//     expect(sel.range.row1).toBe(1); //should find the 2nd row: "Item 2"
//     expect(sel.range.column1).toBe(descColIndex);

//     component.viewState.setSelectionToCell(0, 0);
//     component.findState.findLogic.setValueDirect('item'); //should find every item
//     component.executeCommand(FindCommandNames.FindNext);
//     sel = component.viewState.getSelection();
//     expect(sel.range.row1).toBe(0); //should stay on the 1st row: "Item 1"
//     expect(sel.range.column1).toBe(descColIndex);

//     component.findState.matchCase = true;
//     component.executeCommand(FindCommandNames.FindNext);
//     sel = component.viewState.getSelection();
//     expect(sel.range.row1).toBe(0); //should not find anything and so stay on same cell selection: "Item 1"
//     expect(sel.range.column1).toBe(descColIndex);

//     component.findState.matchCase = false;
//     component.findState.matchWholeWord = true;
//     component.viewState.setSelectionToCell(2, 0); //start past Item 2
//     component.findState.findLogic.setValueDirect('item 2'); //should find Item 2 above, not Item 20 below
//     component.executeCommand(FindCommandNames.FindNext);
//     sel = component.viewState.getSelection();
//     expect(sel.range.row1).toBe(1);
//     expect(sel.range.column1).toBe(descColIndex);

//     component.findState.findLogic.setValueDirect('20'); //should find Item 20 below
//     component.executeCommand(FindCommandNames.FindNext);
//     sel = component.viewState.getSelection();
//     expect(sel.range.row1).toBe(19);
//     expect(sel.range.column1).toBe(descColIndex);

//     component.findState.findIsExpanded = false;
//     component.executeCommand(FindCommandNames.ToggleFind);
//     expect(component.findState.findIsExpanded).toBe(true);

//     component.executeCommand(FindCommandNames.ToggleFind);
//     expect(component.findState.findIsExpanded).toBe(false);
//   });

//   it('can chooseBox', () => {
//     const eid = '1';
//     setupServices(eid);
//     // Sets up grid wrapper
//     component.spreadsheet.initializeGrid();
//     // Adds 101 rows
//     component.gotEstimate(eid);
//     // Somehow, component.spreadsheet.flexGrid.columns.length=component.viewState.columns.length-1

//     expect(component.views[10].sorts[0].fieldDisplayName).toBe('Est WBS: fieldDisplayNames.estimateItem.wbsItem_code');
//     const estimateItems = component.estimate.estimateItems.getAll();
//     // Should have 3 wbs items
//     const wbsKeys = Object.keys(estimateItems[0].wbsItemsByCode);
//     expect(wbsKeys.length).toBe(3);
//     // Should have 1 estimate item
//     expect(component.estimate.estimateItems.length).toBe(1);

//     // value is 301; see above
//     const fieldName = 'wbsItemsByCode.' + wbsKeys[2] + '.code';
//     expect(component.isChoosable(estimateItems[0], fieldName).isChoosableColumn).toBeTruthy();
//     const chooseBoxData = component.wbsChooser.getChooseBoxData(
//       estimateItems[0],
//       fieldName,
//       component.estimate.wbsItems.getAll()[2].code
//     );
//     expect(chooseBoxData).toBeDefined();

//     const fieldName1 = 'wbsItemsByCode.' + wbsKeys[2] + '.code';
//     expect(
//       component.isChoosable(estimateItems[0] as unknown as EstimateItemGroupRow, fieldName1).isChoosableColumn
//     ).toBeTruthy();

//     // Select 302
//     const selected = new ChoiceSelected();

//     // Level 1, second item
//     selected.list = 0;
//     selected.index = 1;
//     component.wbsChooser.chooseBoxSelection(selected, chooseBoxData);

//     // Level 2, Unassigned item
//     selected.list = 1;
//     selected.index = 0;
//     component.wbsChooser.chooseBoxSelection(selected, chooseBoxData);

//     // Level 2, second item
//     selected.list = 1;
//     selected.index = 1;
//     component.wbsChooser.chooseBoxSelection(selected, chooseBoxData);

//     // Level 3, second item
//     selected.list = 2;
//     selected.index = 1;
//     component.wbsChooser.chooseBoxSelection(selected, chooseBoxData);

//     // For calling estimateDataAccess.updateItem
//     const wbsTypes = component.estimate.wbsTypes.getAll();
//     const wbsType = wbsTypes.find((wt) => wt.code === 'Est_WBS#1');
//     const hier = wbsType.wbsHierarchy.wbsTypes;
//     const last = hier.length - 1;
//     const bottomWbsType = hier[last];

//     const estItem = chooseBoxData.item as EstimateItem;
//     const oldItem = estItem.wbsItemsByCode[bottomWbsType.code];
//     estItem.wbsItemsByCode[bottomWbsType.code] = undefined;

//     const bottomWbsItem = component.estimate.wbsItems
//       .getAll()
//       .find((w) => w.isUnassignedWbsItem && w.wbsTypeId === bottomWbsType.id);
//     let oldId: string;
//     if (bottomWbsItem) {
//       oldId = bottomWbsItem.id;
//       bottomWbsItem.id = '0';
//     }

//     component.wbsChooser.chooseBoxAccept(chooseBoxData);
//     // Restore
//     estItem.wbsItemsByCode[bottomWbsType.code] = oldItem;
//     if (oldId) bottomWbsItem.id = oldId;

//     // Dbl click 1st WBS cell
//     component.gridCellDblClicked({ event: undefined, rowIndex: 0, columnIndex: 0 });
//     component.openChooseBox(0, 99, undefined);
//     component.unitRepository.doUnitConversion(1, 'm', 'ft');
//     component.chooserClose();
//   });

//   describe('TotalsPage', () => {
//     it('manageTotalsPage', () => {
//       component.setManageTotalsPagePanelVisibilty(true);
//       expect(component.showManageTotalsPage).toBeTruthy();
//       component.totalsPageConfirmOk();
//       component.totalsPageConfirmCancel();
//     });

//     it('on navigating back to estimate grid', () => {
//       //const value = {showTotalsPageItems: false }
//       component.setManageTotalsPagePanelVisibilty(false);
//       expect(component.showManageTotalsPage).toBeFalsy();
//     });

//     it('restoreTotalsPageItem', () => {
//       const totalsPageItem = new TotalsPageItem('', '1', 'item1', TotalsPageItemType.Markup, MarkupCalcType.Percent);
//       // Don't spy or it'll be stubbed
//       //const spy = spyOn(component, 'totalsPageItemFieldChanged');
//       component.restoreTotalsPageItem(totalsPageItem);
//       expect(component.estimate.totalsPageItems.length).toBeTruthy();
//     });

//     it('add/remove item', () => {
//       component.changeView(ViewInfoKeys.TotalsPage);
//       expect(component.panelToolbarItemTakeoffCalc.disabled).toBeTruthy();

//       // TODO: Right logic
//       const totalsPageItem = new TotalsPageItem('', '1', 'item1', TotalsPageItemType.Markup, MarkupCalcType.Percent);
//       component.totalsPageItemAdded({ item: totalsPageItem, method: ChangeMethod.RowAdd });
//       expect(totalsPageItem.estimateId).toBe(component.estimate.id);

//       component.totalsPageItemDeleted(totalsPageItem);

//       // Coverage for undo/redo
//       component.onToolbarButton('undo');
//       fixture.detectChanges();
//       component.onToolbarButton('redo');
//     });
//   });

//   it('should double click row header/cell and F2', () => {
//     setupGrid(component);
//     setupRows(1, component);

//     const spy1 = spyOn(component.itemExplorerDialog, 'show');
//     component.gridRowHeaderDblClicked({ event: undefined, rowIndex: 0 });
//     expect(spy1).toHaveBeenCalled();

//     const spy2 = spyOn(component.itemExplorerDialog, 'hide');
//     component.hideItemExplorer(undefined);
//     expect(spy2).toHaveBeenCalled();

//     component.gridCellDblClicked({ event: undefined, rowIndex: 0, columnIndex: 0 });

//     //TODO:
//     // component.viewState.setSelectionToCell(0, 0);
//     // component.gridCommandKeyPressed({key: KeyboardEventKey.F2} as KeyboardEvent);

//     component.changeView(ViewInfoKeys.TotalsPage);
//     fixture.detectChanges();
//     const setManageTotalsPagePanelVisibiltySpy = spyOn(component, 'setManageTotalsPagePanelVisibilty');
//     component.gridRowHeaderDblClicked({ event: undefined, rowIndex: 0 });
//     expect(setManageTotalsPagePanelVisibiltySpy).not.toHaveBeenCalled();

//     component.hideItemExplorer(undefined);
//     component.itemExplorerDialog = undefined;
//     component.hideItemExplorer(undefined);

//     // Coverage
//     component.hideRepriceDialog({ repriceDetails: undefined });
//     component.hideRepriceDialog(undefined);
//   });

//   it('should click rowheader', () => {
//     component.gridRowHeaderClicked(true);
//     expect(component.toolbarHelper.getItem('delete').disabled).toBeFalsy();

//     // component.gridRowHeaderClicked(false)
//     // expect(component.toolbarHelper.getItem('delete').disabled).toBeTruthy();
//   });

//   it('get project estimates', () => {
//     const estimate = new MEPEstimateDto();
//     estimate.projectId = '2';

//     component.estimate = new Estimate('1', 'Test');
//     component.estimate.projectId = estimate.projectId;

//     const allEstimates = spyOnProperty(TestBed.inject(EstimatesFacade), 'allEstimates$', 'get').and.returnValue(
//       of([estimate]) as any
//     );
//     component.ngOnInit();
//     expect(allEstimates).toHaveBeenCalled();

//     fixture.detectChanges();
//     allEstimates.and.returnValue(of([]));
//     component.ngOnInit();
//     expect(allEstimates).toHaveBeenCalled();

//     component.onOpenSidePanel();
//     const sharedEstSpy = spyOnProperty(
//       TestBed.inject(SharedEstimateService),
//       'selectedEstimateId$',
//       'get'
//     ).and.returnValue(of('1') as any);
//     component.ngOnInit();
//     expect(sharedEstSpy).toHaveBeenCalled();

//     const clSpy = spyOnProperty(TestBed.inject(CostLibrariesFacade), 'allCostlibraries$', 'get').and.returnValue(
//       of([
//         { name: 'CL1', isOnline: true },
//         { name: 'CL2', isOnline: true },
//       ]) as any
//     );
//     component.ngOnInit();
//     expect(clSpy).toHaveBeenCalled();
//   });

//   it('takeoff calculator state values should be empty if the selected item is an empty bottom row', () => {
//     // for empty bottom row the entity should be undefined
//     const entity = undefined;
//     component.takeoffCalculator = takeoffCalculatorComponent;
//     component.takeoffCalculator.takeoffCalculatorState = new TakeoffCalculatorState(undefined, undefined, undefined);
//     component.takeoffCalculator.takeoffCalculatorState.values = [];
//     component.takeoffCalculator.takeoffCalculatorState.variablesList = [];
//     const setupTakeoffCalculatorOnEstimateItemSpy = spyOn(component, 'setTakeoffCalculatorEstimateItem');
//     component.gridSelectedItemChanged(entity);
//     expect(setupTakeoffCalculatorOnEstimateItemSpy).toHaveBeenCalledWith(undefined);
//     expect(component.takeoffCalculator.takeoffCalculatorState.values.length).toBe(0);
//     expect(component.takeoffCalculator.takeoffCalculatorState.variablesList.length).toBe(0);
//     expect(component.takeoffCalculatorValues.length).toBe(0);
//   });

//   it('gridSelectedItemChanged', () => {
//     expect(component.takeoffCalculatorEstimateItem).toBeUndefined();

//     component.takeoffCalculator = takeoffCalculatorComponent;
//     component.takeoffCalculator.setupTakeoffCalculatorOnEstmateItem = jasmine.createSpy();
//     component.takeoffCalculator.isAutoFormulaLoaded = jasmine.createSpy('isAutoFormulaLoaded').and.returnValue(true);
//     component.panelToolbarItemTakeoffCalc.selected = true;
//     component.gridSelectedItemChanged(new ViewRow(new EstimateItem('eid', 'id')));
//     expect(component.takeoffCalculatorEstimateItem).toBeDefined();
//     expect(component.selectedTotalsPageItemId).toBeFalsy();

//     component.gridSelectedItemChanged(new ViewRow(new EstimateItem('eid', 'id1')));

//     const entity = new EstimateItem('eid', 'id1');
//     const viewRow = new ViewRow(entity);
//     entity.formulaId = '1';
//     component.gridSelectedItemChanged(viewRow);
//     component.itemFieldChanged(entity.id, 'formulaId', ChangeMethod.CellEdit);

//     const entity1 = new TotalsPageRowItem('eid', 'id2');
//     const viewRow1 = new ViewRow(entity1);
//     component.gridSelectedItemChanged(viewRow1);

//     entity1.type = TotalsPageRowItemType.CostType;
//     entity1.estimate = <any>{ totalsPageItemNetCostId: '1' };
//     component.gridSelectedItemChanged(viewRow1);

//     component.itemFieldChanged('id1', 'takeoffUnit', ChangeMethod.CellEdit);
//     const selection = component.viewState.getSelection();
//     component.viewState.selectionChangedSubject.next(selection);
//     component.viewState.selectedItemChangedSubject.next();

//     const estimateItemsFacade = TestBed.inject(EstimateItemsFacade);
//     spyOn(estimateItemsFacade, 'selectEstimateItem');
//     spyOn(component, 'sendMultiWindowMessage');

//     component.itemFieldChanged('id2', 'takeoffUnit', ChangeMethod.CellEdit);

//     expect(estimateItemsFacade.selectEstimateItem).toHaveBeenCalledWith(component.takeoffCalculatorEstimateItem);
//     expect(component.sendMultiWindowMessage).toHaveBeenCalledWith('estimateItemSelected', component.takeoffCalculatorEstimateItem);
//   });

//   it('should not emit estimate item to redux and multi window service if costItems field is changed', () => {
//     const estimateItemsFacade = TestBed.inject(EstimateItemsFacade);
//     spyOn(estimateItemsFacade, 'selectEstimateItem');
//     spyOn(component, 'sendMultiWindowMessage');

//     component.itemFieldChanged('id-1', 'costItemsByCode', ChangeMethod.CellEdit);

//     expect(estimateItemsFacade.selectEstimateItem).not.toHaveBeenCalled();
//     expect(component.sendMultiWindowMessage).not.toHaveBeenCalled();
//   });

//   it('should not emit estimate item to redux and multi window service if wbsItems field is changed', () => {
//     const estimateItemsFacade = TestBed.inject(EstimateItemsFacade);
//     spyOn(estimateItemsFacade, 'selectEstimateItem');
//     spyOn(component, 'sendMultiWindowMessage');

//     component.itemFieldChanged('id-1', 'wbsItemsByCode', ChangeMethod.CellEdit);

//     expect(estimateItemsFacade.selectEstimateItem).not.toHaveBeenCalled();
//     expect(component.sendMultiWindowMessage).not.toHaveBeenCalled();
//   });

//   describe('setupTakeoffCalculatorOnEstmateItem', () => {
//     const eid = 'eid';

//     it('most cases', () => {
//       // Footer case
//       component.setTakeoffCalculatorEstimateItem(new EstimateItemParentFooter(eid, '0'));
//       expect(component.takeoffCalculatorEstimateItem).toBeDefined();

//       // Formula found
//       const estItem = new EstimateItem(eid, '3');
//       estItem.formulaId = '1';
//       const formula = new Formula();
//       formula.id = estItem.formulaId;
//       formula.variables = [new Variable()];
//       formula.variables[0].initialValue = 0;

//       spyOn(TestBed.inject(FormulaRepository), 'getById').and.returnValue(of(formula) as any);
//       component.setTakeoffCalculatorEstimateItem(estItem);

//       // Header
//       const header = new EstimateItem(eid, '1');
//       header.assemblyHeaderId = '1';
//       const child = new EstimateItem(eid, '2');
//       header.childItems = [child];
//       child.description = 'desc';
//       child.takeoffUnit = 'sqft';
//       child.assemblyHeaderId = undefined;
//       child.assemblyMemberId = '1';

//       spyOn(TestBed.inject(AssemblyFormulaRepository), 'getAssemblyFormulaById').and.returnValue(of(formula) as any);
//       component.setTakeoffCalculatorEstimateItem(header);

//       spyOn(TestBed.inject(AssemblyFormulaRepository), 'getAssemblyMemberFormulaById').and.returnValue(
//         of(formula) as any
//       );
//       component.setTakeoffCalculatorEstimateItem(child);
//     });

//     it('formula not found for assembly header', () => {
//       const header = new EstimateItem(eid, '1');
//       header.assemblyHeaderId = '1';
//       spyOn(TestBed.inject(FormulaRepository), 'getById').and.returnValue(of(undefined) as any);
//       spyOn(TestBed.inject(AssemblyFormulaRepository), 'getAssemblyFormulaById').and.returnValue(of(undefined) as any);

//       component.setTakeoffCalculatorEstimateItem(header);
//       expect(component.takeoffCalculatorEstimateItem).toBeDefined();
//     });

//     it('formula not found for est item', () => {
//       const estItem = new EstimateItem(eid, '0');
//       estItem.formulaId = '1';
//       spyOn(TestBed.inject(FormulaRepository), 'getById').and.returnValue(of(undefined) as any);
//       component.setTakeoffCalculatorEstimateItem(estItem);
//       expect(component.takeoffCalculatorEstimateItem).toBeDefined();
//     });

//     it('getFormulaFromEstItem error', () => {
//       const estItem = new EstimateItem(eid, '0');
//       estItem.formulaId = '1';
//       estItem.assemblyHeaderId = undefined;
//       estItem.assemblyMemberId = '1';
//       spyOn(TestBed.inject(FormulaRepository), 'getById').and.returnValue(throwError('error') as any);
//       component.setTakeoffCalculatorEstimateItem(estItem);
//       expect(component.emptyRowSelected).toBeFalsy();
//       expect(component.takeoffCalculatorEstimateItem).toBeDefined();
//     });
//   });

//   it('On adding new wbs, It should update the list of field Infos', () => {
//     const eid = '1';
//     setupServices(eid);

//     const wt1 = new WbsTypeDto();
//     wt1.rootWorkBreakDownTypeId = '1';
//     wt1.id = '1';
//     wt1.name = 'Alternate [1]';
//     wt1.code = 'Alternate_1';

//     const wt2 = new WbsTypeDto();
//     wt2.rootWorkBreakDownTypeId = wt1.rootWorkBreakDownTypeId;
//     wt2.id = '11';
//     wt2.name = 'Level 1';
//     wt2.code = wt1.code + '#1';
//     wt2.parentWorkBreakDownTypeId = wt1.id;

//     spyOn(TestBed.inject(WbsTypeService), 'getWbsTypesByRootWorkBreakDownTypeId').and.returnValue(
//       of([wt1, wt2]) as any
//     );

//     const data = { wbsTypeId: wt1.rootWorkBreakDownTypeId, caller: 'alternate' };
//     component.onWBSCreate(data);
//     expect(component.estimateItemFieldInfoDisplayCategories.length).toBeGreaterThan(0);
//     expect(component.wbsCreateCaller).toBe(data.caller);

//     // Coverage
//     component.onEditWbsItems(data);
//     const stub1 = TestBed.inject(WbsItemNotifier);
//     stub1.itemsUpdated.emit({ wbsTypeId: wt1.id, wbsItemId: "", changeType: ChangeType.Update });
//     const stub2 = TestBed.inject(WbsHierarchyNotifier);
//     stub2.itemsUpdated.emit({ wbsHierarchyId: wt1.id, changeType: ChangeType.Update });
//     stub2.itemsUpdated.emit({ wbsHierarchyId: wt1.id, changeType: ChangeType.Delete });

//     let wbsType = { code: '1', id: '1', isOnline: false, name: 'wbs' } as WbsType;
//     wbsType.wbsItems = new RepositoryById<WbsItem>();
//     wbsType.wbsItems.add(new WbsItem('id', 'id', '11', 'item 1'));
//     component.estimate = new Estimate('test', 'test');
//     component.estimate.wbsHierarchies.add(new WbsHierarchy(component.estimate.id, 'id', 'name', '111', [wbsType]));
//     component.estimate.wbsTypes.add(wbsType);
//     component.estimate.info.alternateWbsTypeIds = ['wt1'];
//     component.editingWbsInEstimateWbsTypeId = 'id';

//     component.onCloseWbsItemsTable([{ code: '1', id: '1', isOnline: true, name: 'wbs edited' }]);
//     expect(component.estimate.wbsHierarchies.getAll()[0].name).toEqual('wbs edited');
//     expect(component.alternateWbsTypeIds).toBeDefined();
//   });

//   it('On deleting the wbs, It should update the list of field Infos', () => {
//     const eid = '1';
//     setupServices(eid);

//     const wt1 = new WbsTypeDto();
//     wt1.rootWorkBreakDownTypeId = '1';
//     wt1.id = '1';
//     wt1.name = 'Alternate [1]';
//     wt1.code = 'Alternate_1';

//     const wt2 = new WbsTypeDto();
//     wt2.rootWorkBreakDownTypeId = wt1.rootWorkBreakDownTypeId;
//     wt2.id = '11';
//     wt2.name = 'Level 1';
//     wt2.code = wt1.code + '#1';
//     wt2.parentWorkBreakDownTypeId = wt1.id;

//     spyOn(TestBed.inject(WbsTypeService), 'getWbsTypesByRootWorkBreakDownTypeId').and.returnValue(
//       of([wt1, wt2]) as any
//     );

//     const data = { wbsTypeId: wt1.rootWorkBreakDownTypeId, caller: 'alternate' };
//     component.onWBSCreate(data);
//     expect(component.estimateItemFieldInfoDisplayCategories.length).toBeGreaterThan(0);
//     expect(component.wbsCreateCaller).toBe(data.caller);

//     component.estimate.info.alternateWbsTypeIds = ['2'];

//     const stub1 = TestBed.inject(WbsHierarchyNotifier);
//     stub1.itemsUpdated.emit({ wbsHierarchyId: wt1.id, changeType: ChangeType.Delete });

//     expect(component.estimate.wbsHierarchies.getAll().length).toBe(1);
//   });

//   it('should open drawings page in new window when 2d takeoff button dialog applied', () => {
//     const router = TestBed.inject(Router);
//     const serializeUrlSpy = spyOn(router, 'serializeUrl');
//     spyOn(window, 'open');

//     const onOpeningCanvasTabSpy = spyOn(component, 'onOpeningCanvasTab');

//     component.navigateToDrawingsPage();

//     let expectedUrlTree = router.createUrlTree(['/drawings'], { queryParams: { estimateId: component.estimate.id } });

//     expect(serializeUrlSpy).toHaveBeenCalledWith(expectedUrlTree);
//     expect(onOpeningCanvasTabSpy).toHaveBeenCalled();
//   });

//   it('should show simplePopupOk', () => {
//     const spy = spyOn(component.simpleModal, 'hide');
//     component.simplePopupOk();

//     expect(spy).toHaveBeenCalled();
//   });

//   describe('takeoffCalculatorService', () => {
//     function createComponent() {
//       fixture = TestBed.createComponent(EstimateComponent);
//       component = fixture.componentInstance;
//       fixture.detectChanges();
//     }

//     // it('store function should be called when click on Add button ', () => {
//     //   createComponent();
//     //   let storeSpy = spyOn(component.takeoffCalculatorService, 'store');
//     //   //let expected = { value: '{"resultValue":3,"subtract":false}' };
//     //   let expected = new TakeoffCalculatorResult();
//     //   component.onAdd(expected);

//     //   expect(storeSpy).toHaveBeenCalledWith('takeoffQuantityResult', expected);
//     // });

//     // it('store function should be called when click on Subtract button ', () => {
//     //   createComponent();
//     //   let storeSpy = spyOn(component.takeoffCalculatorService, 'store');
//     //   //let expected = { value: '{"resultValue":3,"subtract":true}' };
//     //   let expected = new TakeoffCalculatorResult();
//     //   component.onSubtract(expected);

//     //   expect(storeSpy).toHaveBeenCalledWith('takeoffQuantityResult', expected);
//     // });

//     // it('changes should be detected whenever variable is changed', () => {
//     //   const variable = new Variable();
//     //   variable.id = 'v-123';
//     //   variable.name = 'v-name-1';
//     //   variable.initialValue = 1;

//     //   const canvasLink = new TakeoffVariable(variable);
//     //   canvasLink.annotationId = 'a-123';
//     //   canvasLink.drawingId = 'd-123';

//     //   const value = JSON.stringify({ variable: canvasLink });
//     //   const takeoffCalculatorService = TestBed.inject(TakeoffCalculatorService);
//     //   createComponent();
//     //   var change = { key: component.variableKey, value: { value: value } };
//     //   takeoffCalculatorService.changes$ = of(change);

//     //   component.ngOnInit();
//     //   fixture.detectChanges();
//     //   expect(component.variablesLinks).toBeDefined();
//     // });

//     it('changes should be detected whenever takeoff quantity result is changed with add button click', () => {
//       const takeoffCalculatorService = TestBed.inject(TakeoffCalculatorService);
//       createComponent();
//       const onAddOrSubtractSpy = spyOn(component, 'applyTakeoffCalculatorResult');
//       const result = new TakeoffCalculatorResult();
//       result.results = [ new FormulaResult("1", "", 3, "ft")];
//       var change = { key: TakeoffCalculatorMessageKey.Add, value: result };
//       takeoffCalculatorService.changes$ = of(change);

//       component.ngOnInit();
//       fixture.detectChanges();
//       expect(onAddOrSubtractSpy).toHaveBeenCalledWith(result, ChangeMethod.AddQuantity);
//     });

//     it('changes should be detected whenever takeoff quantity result is changed with subtract button click', () => {
//       const takeoffCalculatorService = TestBed.inject(TakeoffCalculatorService);
//       createComponent();
//       const onAddOrSubtractSpy = spyOn(component, 'applyTakeoffCalculatorResult');
//       const result = new TakeoffCalculatorResult();
//       result.results = [ new FormulaResult("1", "", 3, "ft")];      
//       var change = { key: TakeoffCalculatorMessageKey.Subtract, value: result };
//       takeoffCalculatorService.changes$ = of(change);

//       component.ngOnInit();
//       fixture.detectChanges();
//       expect(onAddOrSubtractSpy).toHaveBeenCalledWith(result, ChangeMethod.SubtractQuantity);
//     });

//     it('should not call applyTakeoffCalculatorResult function if change value is null after change detection', () => {
//       const takeoffCalculatorService = TestBed.inject(TakeoffCalculatorService);
//       createComponent();
//       const onAddOrSubtractSpy = spyOn(component, 'applyTakeoffCalculatorResult');
//       var change = { key: TakeoffCalculatorMessageKey.Add, value: null };
//       takeoffCalculatorService.changes$ = of(change);

//       component.ngOnInit();
//       fixture.detectChanges();
//       expect(onAddOrSubtractSpy).not.toHaveBeenCalled();
//     });

//     // it('should call unLinkAnnotationToVariable function if change unlink action is performed', () => {
//     //   const takeoffCalculatorService = TestBed.inject(TakeoffCalculatorService);
//     //   createComponent();
//     //   const unLinkAnnotationToVariableSpy = spyOn(component, 'unLinkAnnotationToVariable');
//     //   const value = JSON.stringify({ unlinkItemId: 'Item 1', deletedAnnotationGroupId: 'a-123' });
//     //   const change = { key: component.unlinkKey, value: { value: value } };
//     //   takeoffCalculatorService.changes$ = of(change);

//     //   component.ngOnInit();
//     //   expect(unLinkAnnotationToVariableSpy).toHaveBeenCalledWith(change);
//     // });

//     // xit('changes should be detected whenever unlink is performed', () => {
//     //   const canvasLink = new CanvasLink();
//     //   canvasLink.annotationId = 'a-123';
//     //   canvasLink.drawingId = 'd-123';
//     //   canvasLink.variableId = 'v-123';
//     //   canvasLink.variableName = 'X';

//     //   const estimate = new Estimate('1');
//     //   const estimateItem = new EstimateItem(estimate, 'est-1');
//     //   estimateItem.takeoffId = 'Item 1';
//     //   const canvasLinkKey = CanvasLink.composeKey(canvasLink.passNumber, canvasLink.variableName);      
//     //   estimateItem.canvasLinks = { [canvasLinkKey]: canvasLink };
//     //   createComponent();
      
//     //   component.estimate = estimate;
//     //   component.estimate.estimateItems.add(estimateItem)
//     //   const value = JSON.stringify({ unlinkItemId: 'Item 1', deletedAnnotationGroupId: 'a-123' });
//     //   const change = { key: component.unlinkKey, value: { value: value } };

//     //   component.unLinkAnnotationToVariable(change);
//     //   expect(component.variablesLinks).toBeDefined();
//     // });
//   });

//   //TODO:
//   // it('Ctrl-cvxd', () => {
//   //   setupViewColumns();
//   //   setupRows(3);
//   //   ['c', 'v', 'x', 'd'].forEach(key => expect(component.onKeyDownGrid(createKeyboardEvent(key, true))).toBeUndefined());

//   //   const row = component.flexGrid.rows[0] as ViewRow;
//   //   ['c', 'v', 'x', KeyboardEventKey.Delete].forEach(key => {
//   //     component.viewState.setSelectionToCell(0, 1);
//   //     component.dblClickCell(undefined, {row: row, col: component.flexGrid.columns[1]});
//   //     expect(component.onKeyDownGrid(createKeyboardEvent(key, true))).toBeUndefined();
//   //   });

//   //   // queryXXX
//   //   spyOn(component, 'queryClipboardCopy').and.returnValue(true);
//   //   component.clipboardCopy();

//   //   spyOn(component, 'queryClipboardPaste').and.returnValue(true);
//   //   component.clipboardPaste();

//   //   spyOn(component, 'queryClipboardCut').and.returnValue(true);
//   //   component.clipboardCut();

//   //   spyOn(component, 'queryClipboardDelete').and.returnValue(true);
//   //   component.clipboardDelete();

//   //   spyOn(component, 'queryFilldown').and.returnValue(true);
//   //   component.filldown();
//   // });

//   // This file was TOO long (2400+ lines), and below is just one way to break it apart
//   it('estWbsAlterTests', () => {
//     estWbsAlterTests(component);
//   });
//   // DEV: If you need to add more tests, see if you can follow the above way
//   // I managed to bring Branches to > 80% on 6/16/2022!

//   it('PanelToolbarHelper should work', () => {
//     expect(component.panelToolbarHelper).toBeDefined();

//     component.panelToolbarHelper.updateItemTexts('prefix.', <any>{ translate: (key: string) => key });
//     component.panelToolbarChangeView(false, false, false);
//     component.panelToolbarChangeView(true, true, false);

//     component.panelToolbarHelper.selectItem(PtbItemNames.estimateWbs);
//     component.panelToolbarHelper.selectItem(PtbItemNames.takeoffCalculator);
//     expect(component.activeTakeoffPanel).toBeTruthy();

//     component.panelToolbarHelper.deselectSelected();
//     component.panelToolbarHelper.findAndEnableItem();
//   });

//   // xit('should assign canvas link value from estimate item canvasLinks', () => {
//   //   const variable = new Variable();
//   //   variable.id = 'v-123';
//   //   variable.name = 'X';
//   //   variable.initialValue = 1;

//   //   const takeoffVariable = new TakeoffVariable(variable);
//   //   takeoffVariable.annotationId = 'a-123';
//   //   takeoffVariable.drawingId = 'd-123';

//   //   let canvasLink = new CanvasLink();
//   //   canvasLink.annotationId = 'a-123';
//   //   canvasLink.drawingId = 'd-123';
//   //   canvasLink.variableId = 'v-123';
//   //   canvasLink.variableName = 'X';

//   //   const estimate = new Estimate('', '');
//   //   const estimateItem = new EstimateItem(estimate, '1');
//   //   estimateItem.estimate.units = repositoryByKeyForUnits;
//   //   const canvasLinkKey = CanvasLink.composeKey(canvasLink.passNumber, canvasLink.variableName);      
//   //   estimateItem.canvasLinks = { [canvasLinkKey]: canvasLink };

//   //   const value = { value: JSON.stringify({ variable: takeoffVariable }) };

//   //   const estimateItemsFacade = TestBed.inject(EstimateItemsFacade);
//   //   spyOn(estimateItemsFacade, 'selectEstimateItem');
//   //   spyOn(component, 'sendMultiWindowMessage');
//   //   const fieldWasChangedTrackableChangeSpy = spyOn(
//   //     component.transition.estimateViewRecManager,
//   //     'fieldWasChangedTrackableChange'
//   //   );
//   //   getActiveViewRecSpy.and.returnValue(estimateItem);

//   //   component.onLinkingAnnotationToVariable(value);

//   //   expect(component.variablesLinks).toEqual({ [canvasLink.variableName]: canvasLink });
//   //   expect(estimateItemsFacade.selectEstimateItem).toHaveBeenCalledWith(estimateItem);
//   //   expect(component.sendMultiWindowMessage).toHaveBeenCalledWith('estimateItemSelected', estimateItem);
//   //   expect(fieldWasChangedTrackableChangeSpy).toHaveBeenCalled();
//   // });

//   // it('should update takeoff Id from estimate item takeoff Id', () => {
//   //   const variable = new Variable();
//   //   variable.id = 'v-123';
//   //   variable.name = 'X';
//   //   variable.initialValue = 1;

//   //   const takeoffVariable = new TakeoffVariable(variable);
//   //   takeoffVariable.annotationId = 'a-123';
//   //   takeoffVariable.drawingId = 'd-123';

//   //   let canvasLink = new CanvasLink();
//   //   canvasLink.annotationId = 'a-123';
//   //   canvasLink.drawingId = 'd-123';
//   //   canvasLink.variableId = 'v-123';
//   //   canvasLink.variableName = 'X';

//   //   const estimate = new Estimate('', '');
//   //   const estimateItem = new EstimateItem(estimate, '1');
//   //   estimateItem.estimate.units = repositoryByKeyForUnits;
//   //   const canvasLinkKey = CanvasLink.composeKey(canvasLink.passNumber, canvasLink.variableName);      
//   //   estimateItem.canvasLinks = { [canvasLinkKey]: canvasLink };
//   //   estimateItem.takeoffId = 'takeoff-id';

//   //   const value = { value: JSON.stringify({ variable: takeoffVariable, takeoffId: 'new-takeoff-id' }) };

//   //   const estimateItemsFacade = TestBed.inject(EstimateItemsFacade);
//   //   spyOn(estimateItemsFacade, 'selectEstimateItem');
//   //   spyOn(component, 'sendMultiWindowMessage');
//   //   const fieldWasChangedTrackableChangeSpy = spyOn(
//   //     component.transition.estimateViewRecManager,
//   //     'fieldWasChangedTrackableChange'
//   //   );
//   //   getActiveViewRecSpy.and.returnValue(estimateItem);

//   //   component.onLinkingAnnotationToVariable(value);

//   //   expect(component.variablesLinks).toEqual({ [canvasLink.variableName]: canvasLink });
//   //   expect(estimateItemsFacade.selectEstimateItem).toHaveBeenCalledWith(estimateItem);
//   //   expect(component.sendMultiWindowMessage).toHaveBeenCalledWith('estimateItemSelected', estimateItem);
//   //   expect(fieldWasChangedTrackableChangeSpy).toHaveBeenCalled();
//   //   expect(estimateItem.takeoffId).toBe('new-takeoff-id');
//   // });

//   it('should assign chosen labor crew to item', () => {
//     setupGrid(component);
//     setupRows(20, component);

//     //get an estimate item
//     const viewRow = component.viewState.getRowAtIndex(0);
//     const item = viewRow.dataItem as undefined as EstimateItem;

//     //set up estimate costtypes
//     component.estimate.costTypes.clear();
//     const costType = new CostType("estId", "ctId", "Labor", "Labor");
//     costType.costCategory = CostCategory.Labor;
//     component.estimate.costTypes.add(costType);

//     //add a Labor costitem to the estimate item
//     const labor = new CostItem("estId", "itemId");
//     labor.costType = costType;
//     item.costItemsByCode[costType.code] = labor;
//     //item.costs = {"Labor": labor};

//     //add a Labor Crew column and set spread selection
//     const fieldName = EstimateItem.composeCostItemFieldName(costType, "code"); //"costItemsByCode.Labor.code"
//     const col = new ViewColumnInfo(fieldName, "Labor Crew", DataType.String);
//     component.spreadsheet.viewState.columns.push(col);
//     const laborColIndex = component.spreadsheet.viewState.columns.findIndex((col) => col.fieldDisplayName === "Labor Crew");
//     //expect(laborColIndex).toBe(6);
//     component.viewState.setSelectionToCell(0, laborColIndex);
    
//     const chooseCrewComponent = jasmine.createSpyObj('ChooseCrewComponent', ['state', 'showSelectedValues']);
//     const stateInit = jasmine.createSpy('state.init');
//     chooseCrewComponent.state.init = stateInit;
//     component.chooseCrewComponent = chooseCrewComponent;

//     //test init choose crew dialog
//     component.gridCellDblClicked({"event": new MouseEvent("dblclick"), "rowIndex": 0, "columnIndex": laborColIndex});
//     expect(item.costItemsByCode["Labor"].code).toBeFalsy();
//     expect(item.costItemsByCode["Labor"].labEqDatabaseId).toBeFalsy();
//     expect(item.costItemsByCode["Labor"].labEqRateTableName).toBeFalsy();
//     expect(item.costItemsByCode["Labor"].labEqRateTableColumnName).toBeFalsy();

//     // TODO: Fix ChooseCrewComponent state set up
//     //set up the selections in the ChooseCrew dialog
//     // component.chooseCrewComponent.state.setSelectedDatabase(component.chooseCrewComponent.state.allDatabases[0]);
//     // component.chooseCrewComponent.state.setSelectedCrew(component.chooseCrewComponent.state.crews[0]);
//     // component.chooseCrewComponent.state.setSelectedRateTable(component.chooseCrewComponent.state.rateTables[0]);
//     // component.chooseCrewComponent.state.setSelectedColumn(component.chooseCrewComponent.state.selectedRateTable.baseRateColumns[0]);

//     // component.assignChosenCrew();
//     // expect(item.costItemsByCode["Labor"].code).toBeTruthy();
//     // expect(item.costItemsByCode["Labor"].labEqDatabaseId).toBeTruthy();
//     // expect(item.costItemsByCode["Labor"].labEqRateTableName).toBeTruthy();
//     // expect(item.costItemsByCode["Labor"].labEqRateTableColumnName).toBeTruthy();
//   });
  
//   xit('should unlink annotation if it has been linked with only one estimate item', () => {
//     const variable = new Variable();
//     variable.id = 'v-123';
//     variable.name = 'X';
//     variable.initialValue = 1;

//     const takeoffVariable = new TakeoffVariable(variable);
//     takeoffVariable.annotationId = null;
//     takeoffVariable.drawingId = 'd-123';

//     let canvasLink = new CanvasLink();
//     canvasLink.annotationId = 'a-123';
//     canvasLink.drawingId = 'd-123';
//     canvasLink.variableId = 'v-123';
//     canvasLink.variableName = 'X';

//     const estimate = new Estimate('', '');
//     const estimateItem = new EstimateItem(estimate, '1');
//     estimateItem.estimate.units = repositoryByKeyForUnits;
//     //const canvasLinkKey = CanvasLink.composeKey(canvasLink.passNumber, canvasLink.variableName);      
//     //estimateItem.canvasLinks = { [canvasLinkKey]: canvasLink };

//     const value = { value: JSON.stringify({ variable: takeoffVariable }) };

//     const estimateItemsFacade = TestBed.inject(EstimateItemsFacade);
//     spyOn(estimateItemsFacade, 'selectEstimateItem');
//     spyOn(component, 'sendMultiWindowMessage');
//     spyOn(component.transition.estimateViewRecManager, 'fieldWasChangedTrackableChange');
//     getActiveViewRecSpy.and.returnValue(estimateItem);

//     const stateService = TestBed.inject(StateService);
//     const unlinkTakeoffsSpy = spyOn(stateService, 'unlinkTakeoffs');
//     const expectedResult = { takeoffId: estimateItem.takeoffId, groupId: canvasLink.annotationId };

//     const eiSvc = TestBed.inject(EstimateItemService);
//     spyOn(eiSvc, 'canUnlinkAnnotation').and.returnValue(of(true));

//     //component.onLinkingAnnotationToVariable(value);

//     expect(unlinkTakeoffsSpy).toHaveBeenCalledOnceWith([expectedResult]);
//   });

//   it('should display updated sorting chips when the selected wbs view name is updated', () => {
//     let wbsType = { code: '1', id: 'id', isOnline: false, name: 'wbs' } as WbsType;
//     wbsType.wbsItems = new RepositoryById<WbsItem>();
//     wbsType.wbsItems.add(new WbsItem('est-id', 'wbsitem-id', '', 'item 1'));
//     component.estimate = new Estimate('test', 'test');
//     component.estimate.wbsHierarchies.add(new WbsHierarchy(component.estimate.id, 'id', 'name', 'wt-code', [wbsType]));
//     wbsType.id = '1';
//     component.estimate.wbsTypes.add(wbsType);

//     let viewInfo = new ViewInfo();
//     viewInfo.id = 'wt-code';
//     viewInfo.name = 'new wbs view';
//     let viewSortInfo = new ViewSortInfo(component.estimateItemRecTypeId, 'wbsItemsByCode.1.1', 'wbs: level 1', 1);
//     viewInfo.sorts.push(viewSortInfo);

//     let chipInfo = new ViewInfo();
//     chipInfo.id = 'wt-code';
//     chipInfo.name = 'new wbs view';
//     let chipSortInfo = new ViewSortInfo(component.estimateItemRecTypeId, 'wbs not in sync', 'wbs: level 1', 1);

//     let chipSortInfos: ViewSortInfo[] = [];
//     chipSortInfos.push(chipSortInfo);

//     component.chipHelper.allViewSortInfo = chipSortInfos;

//     component.selectedEstimateViewId = viewInfo.id;

//     spyOn(component.transition.defaultTwineViews, 'createTotalsByWbsView').and.returnValue(viewInfo);
//     let fieldDisplayNameChangedSpy = spyOn(component.transition, 'fieldDisplayNameChanged');
//     let setEstimateItemFieldInfoDisplayCategories = spyOn(component, 'setEstimateItemFieldInfoDisplayCategories');

//     const oldWbsName = 'wbs: level 2';
//     const newWbsName = 'wbs: level 1';

//     const wbsTypeNotifier = TestBed.inject(WbsTypeNotifier);
//     wbsTypeNotifier.itemsUpdated.emit({
//       wbsTypeId: 'id',
//       changeType: ChangeType.Update,
//       fieldName: WbsType.nameof('name'),
//       oldValue: oldWbsName,
//       newValue: newWbsName,
//     });

//     expect(fieldDisplayNameChangedSpy).toHaveBeenCalledWith(TypeId.EstimateItem);
//     expect(setEstimateItemFieldInfoDisplayCategories).toHaveBeenCalled();
//   });

//   it('should unsubscribe wbsTypeChangedSubscription when destoryed', () => {
//     let wbsTypeChangedSubscriptionSpy = spyOn(component['wbsTypeChangedSubscription'], 'unsubscribe');

//     component.ngOnDestroy();

//     expect(wbsTypeChangedSubscriptionSpy).toHaveBeenCalled();
//   });

//   it('should onKeyUpGridOptions', () => {
//     let event1 = { key: KeyboardEventKey.Enter } as KeyboardEvent;
//     let event2 = { key: KeyboardEventKey.Escape } as KeyboardEvent;
    
//     component.onKeyUpGridOptions(event1);
//     component.onKeyUpGridOptions(event2);
//     component.showGridOptions();
//     component.closeGridOptionsModal(undefined);
//     component.closeGridOptionsModal(new GridOptions());
//     component.closeTableModal(undefined);
//     component.closeTableModal({});

//   });

//   it('should onAdd/onSubtract', () => {

//     const item = new EstimateItem('1', '3');
//     item.takeoffQuantity = 5;
//     item.takeoffUnit = 'acre';
//     component.takeoffCalculatorEstimateItem = item;

//     component.onAdd(undefined);
//     component.onSubtract(undefined);

//     const resultValue = new TakeoffCalculatorResult();
//     resultValue.results = [ {value: 11, name: "", id: "", unit: "acre"}];
//     resultValue.values = [ {value: 11, name: "Area", unit: "acre", valueName: "", drawingId: undefined, annotationId: undefined}];

//     component.onAdd(resultValue);
//     component.onSubtract(resultValue);
//     component.onUpdatePass(resultValue);
//     component.onReplacePass(resultValue);
//     component.onRemovePass(resultValue);

//     component.onReviewPass(undefined);
//     component.onReviewPass(new Pass());    

//   });

  

//   it('should return default field display name by wbsHierarchy and field names', () => {
//     const wbsHierachyName = 'WBS 1';
//     const fieldName = 'Level 1';
//     const expectedFieldDisplayName = wbsHierachyName + ": " + fieldName;

//     expect(WbsType.defaultFieldDisplayName(wbsHierachyName, fieldName)).toBe(expectedFieldDisplayName);
//   })

//   it('should send message to windows and update estimates store when Est info name changes', () => {
//     const mockData = { fieldName: 'name', oldValue: 'Est 1' };
//     const sendMessageSpy = spyOn(component, 'sendMultiWindowMessage');
//     const estimatesFacade = TestBed.inject(EstimatesFacade);
//     const updateEstimateSpy = spyOn(estimatesFacade, 'updateEstimate');
//     const mockEstimate = <MEPEstimateDto>{ id: '1234', name: 'Est 1' };

//     component.mepEst = mockEstimate;
//     component.updateEstimate(mockData);

//     expect(sendMessageSpy).toHaveBeenCalledWith('updateEstimate', { estimate: component.mepEst });
//     expect(updateEstimateSpy).toHaveBeenCalledWith(mockEstimate);
//   });

//   it('should update canvas tab opening status based on the estimates store', () => {
//     const estimatesFacade = TestBed.inject(EstimatesFacade);
//     spyOnProperty(estimatesFacade, 'isCanvasTabOpening$', 'get').and.returnValue(of(true));

//     fixture = TestBed.createComponent(EstimateComponent);
//     component = fixture.componentInstance;
//     fixture.detectChanges();

//     expect(component.isCanvasTabOpening).toBeTruthy();
//   });

//   afterEach(() => {
//     TestBed.resetTestingModule();
//   });
// });

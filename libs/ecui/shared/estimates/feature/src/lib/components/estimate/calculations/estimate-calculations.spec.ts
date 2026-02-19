import { WbsEstimateIntersectDto, WbsHierarchy, WbsTypeDto, WbsTypeClients, WbsItemDto } from "@hcworkspace/ecui/shared/work-breakdown-structures/data-access";
import { CostTypeDto, CostCategory } from "@hcworkspace/ecui/shared/cost-types/model";
import { Transition } from "../view/transition";
import { TranslocoService, TranslocoTestingModule } from "@jsverse/transloco";
import { EMPTY, empty, of } from "rxjs";
import { TestBed } from "@angular/core/testing";
import { RouterTestingModule } from "@angular/router/testing";
import { FormulasModule } from "@hcworkspace/ecui/shared/formulas/feature";
import { FormulaDto } from "@hcworkspace/ecui/shared/formulas/model";
import { FormulaService } from "@hcworkspace/ecui/shared/formulas/data-access";
import { FormulaRepository } from "@hcworkspace/ecui/shared/formulas/data-access";
import { Estimate, EstimateLoader, EstimateDataSource, EstimateItem, EstimateDataAccess, EstimateChangeNotifier, CostItem, CostType, TotalsPageItemDto } from "@hcworkspace/ecui/shared/estimates/feature";
import { ViewInfo, ViewState } from "@hcworkspace/ecui/ui-common";
import { FieldPath, RepositoryByKey } from "@hcworkspace/ecui/utils-common";
import { TranslocoHelper } from "libs/ecui/utils-common/src/lib/test/transloco-helper";
import { ViewInfoLoader } from '../../../views/view-info-loader';
import { TypeId } from "../../../data/TypeId";
import { MEPEstimateDto } from "@hcworkspace/ecui/shared/estimates/data-access";
import { StateService } from "../../../application-services/state.service";
import { UserAppSettingManager } from '@hcworkspace/ecui/ui-common';
import { StoreModule } from "@ngrx/store";
import { EffectsModule } from "@ngrx/effects";
import { LaborEquipDatabasesConfig } from "@hcworkspace/ecui/shared/labor-equip-databases/data-access";
import { get } from "jquery";
import { KeyQuantityType, KeyQuantityTypeDto } from "@hcworkspace/ecui/shared/keyquantitytypes/data-access";
import { CostItemDto, EstimateItemDto } from "@hcworkspace/ecui/shared/estimates/model";
import { ProjectViewDto } from "@hcworkspace/ecui/shared/projects/data-access";
import { LabEqAllData } from "@hcworkspace/ecui/shared/labor-equip-databases/feature";
import { UnitOfMeasureAndMetadata, UnitRepository, UnitService, UnitWithCode } from "@hcworkspace/ecui/shared/units/data-access";
import { ChangeMethod } from "@hcworkspace/ecui/utils-common-model";
import { EstimateItemHelper } from "../helpers/EstimateItemHelper";
import { MarkupCalcType, TotalsPageItemType } from "../../../data/totalspageitem";

describe('transition', () => {
    let estimate: Estimate;
    let transition: Transition;
    let viewState: ViewState;
    let estimateDataAccess: EstimateDataAccess;
    let unitServiceMock: jasmine.SpyObj<UnitService>;

    const estimateServiceStub = <any> {
      update: (value: MEPEstimateDto) => of(value)
    };
    const estimateItemServiceStub = <any>{
      // batchdelete(request: any) { return of(request) },
        delete: (id: any) => of(true),
      // batchaddOldTakeoffService(request: any) { return of(request) },
        add: (dto: any) => of(dto),
        addEstimateItems: (value: string[]) => of([])
    };
    const estimateTotalsServiceStub = <any>{
        updateEstimateTotalsById(item: any) { return of(true); },
        createEstimateTotals(item: any) { return of(item); },
        deleteEstimateTotalsById(id: string) { return of(true); }
    };
    const wbsLoadSaveStub = <any>{
        updateWbsEstimateIntersects(item: any) { return of(true); },
        addOrUpdateWbsEstimateIntersects(item: any) { return of(item); },
        deleteWbsEstimateIntersects(id: string) { return of(true); },
        get wbsItemIntersectsUpdated$() {return of(undefined)},
        get wbsItemIntersectsUpdateFailed$() {return of(undefined)},
        get wbsItemIntersectsDeleted$() {return of(undefined)},
        get wbsItemIntersectsDeleteFailed$() {return of(undefined)}
    };
    const estimateChangeNotifier = new EstimateChangeNotifier(); // TODOSS

    const formulaServiceStub = <any>{
        getFormulas() { return of([new FormulaDto()]); },
        getById(id: string) { return of(new FormulaDto()); }
      };

      const formulaRepositoryStub = <any>{
        getFormulas() { return of([new FormulaDto()]); },
        getById(id: string) { return of(new FormulaDto()); }
      };

      const stateServiceStub = <any>{
        get userSettings$() {
          return of({ value: { views: { pinnedViews: [], userViews: [], defaultViewId: "" }}});
        },
        saveUserSettings: () => {},
        get isUserSettingsLoaded$() {
          return of(EMPTY);
        }
      };

      const userAppSettingManagerStub = <any>{
        getSettingByKeys(key) {
          return of();
        },
  
        setSettingByKeys(value, key) {},
  
        getSettings() {
          return of({});
        },
      };

        unitServiceMock = jasmine.createSpyObj<UnitService>('UnitService', ['getUnitsMetaData']);
    
        const unitOfMeasureAndMetadata : UnitOfMeasureAndMetadata = {
          uom: [
            {
              "id": "222c01eb-d9cf-459a-8fa4-fe3119aae280",
              "name": "Count",
              "code": "count",
              "unitSystemId": "8fc22d2e-2fe1-44da-b095-511117c2a3b7",
              "unitSystemIndex": 0,
              "unitTypeId": "cf78f8e9-4391-478b-ad4f-f344f665eca2",
              "defaultConversionUnitCode": "",
              "aliasCodes": "cnt",
              "definition": "",
              "convertMultiply": 1.0,
              "convertDivide": 1.0,
              "dimensionLength": 0,
              "dimensionTime": 0,
              "dimensionWeight": 0,
              "dimensionMoney": 0,
              "isDefault": true,
              "isDeleted": false,
              "isBaseUnit": true,
            },
            {
              "id": "2a872d8b-fa05-42f8-90b2-e2bb5f30e80a",
              "name": "Each",
              "code": "each",
              "unitSystemId": "8fc22d2e-2fe1-44da-b095-511117c2a3b7",
              "unitSystemIndex": 0,
              "unitTypeId": "cf78f8e9-4391-478b-ad4f-f344f665eca2",
              "defaultConversionUnitCode": "",
              "aliasCodes": "ea, EA",
              "definition": "1*count",
              "convertMultiply": 1.0,
              "convertDivide": 1.0,
              "dimensionLength": 0,
              "dimensionTime": 0,
              "dimensionWeight": 0,
              "dimensionMoney": 0,
              "isDefault": true,
              "isDeleted": false,
              "isBaseUnit": false
            },
            {
              "id": "a13bde1f-057b-4537-8d3e-cbdc9e4d4a8f",
              "name": "Feet",
              "code": "ft",
              "unitSystemId": "03fa1b21-5b18-4fee-8fb6-2def7b5ecd6d",
              "unitSystemIndex": 2,
              "unitTypeId": "b977471c-fe25-41ad-aab5-7f7af8dff7b2",
              "defaultConversionUnitCode": "m",
              "aliasCodes": "FT",
              "definition": "0.3048*m",
              "convertMultiply": 0.3048,
              "convertDivide": 1.0,
              "dimensionLength": 1,
              "dimensionTime": 0,
              "dimensionWeight": 0,
              "dimensionMoney": 0,
              "isDefault": true,
              "isDeleted": false,
              "isBaseUnit": false
            },
            {
              "id": "44c45139-123c-431d-8e92-013f3aed2a44",
              "name": "Square Feet",
              "code": "sqft",
              "unitSystemId": "03fa1b21-5b18-4fee-8fb6-2def7b5ecd6d",
              "unitSystemIndex": 2,
              "unitTypeId": "22c80a4c-4d3b-49b8-80ec-3abc898e9a54",
              "defaultConversionUnitCode": "m2",
              "aliasCodes": "sf, SF",
              "definition": "1*ft^2",
              "convertMultiply": 0.09290304,
              "convertDivide": 1.0,
              "dimensionLength": 2,
              "dimensionTime": 0,
              "dimensionWeight": 0,
              "dimensionMoney": 0,
              "isDefault": true,
              "isDeleted": false,
              "isBaseUnit": false,
            },
          ],
          unitType: [
            {
              "id": "cf78f8e9-4391-478b-ad4f-f344f665eca2",
              "typeName": "Count",
              "localizedTypeName": "Count",
              "iconName": "hashtag",
              "dimensionLength": 0,
              "dimensionTime": 0,
              "dimensionWeight": 0,
              "dimensionMoney": 0
            },
            {
              "id": "b977471c-fe25-41ad-aab5-7f7af8dff7b2",
              "typeName": "Length",
              "localizedTypeName": "Length",
              "iconName": "measure-vertical",
              "dimensionLength": 1,
              "dimensionTime": 0,
              "dimensionWeight": 0,
              "dimensionMoney": 0,
            },
            {
              "id": "22c80a4c-4d3b-49b8-80ec-3abc898e9a54",
              "typeName": "Area",
              "localizedTypeName": "Area",
              "iconName": "design",
              "dimensionLength": 2,
              "dimensionTime": 0,
              "dimensionWeight": 0,
              "dimensionMoney": 0
            },
          ],
          unitSystem: [
            {
              "id": "8fc22d2e-2fe1-44da-b095-511117c2a3b7",
              "systemIndex": 0,
              "systemName": "None",
              "localizedSystemName": "None",
            },
            {
              "id": "2f5de8bb-60bc-4357-b993-2c7ed877225d",
              "systemIndex": 1,
              "systemName": "Metric",
              "localizedSystemName": "Metric",
            },
            {
              "id": "03fa1b21-5b18-4fee-8fb6-2def7b5ecd6d",
              "systemIndex": 2,
              "systemName": "US Customary",
              "localizedSystemName": "US Customary"
            }
          ]
        };
        unitServiceMock.getUnitsMetaData.and.returnValue(of(unitOfMeasureAndMetadata)); // Default to empty units, override in tests as needed
    

    beforeEach(async() => {
        await TestBed.configureTestingModule({
            imports: [RouterTestingModule, 
              TranslocoTestingModule.forRoot({
                langs: { en: {} },
                translocoConfig: {
                  availableLangs: ['en'],
                   defaultLang: 'en',
                }
              }),
              FormulasModule, StoreModule.forRoot({}), EffectsModule.forRoot([])
            ],
            providers: [
                TranslocoHelper.provide(),
                { provide: FormulaService, useFactory: () => formulaServiceStub },
                { provide: StateService, useFactory: () => stateServiceStub },
                { provide: FormulaRepository, useFactory: () => formulaRepositoryStub },
                { provide: UserAppSettingManager, useFactory: () => userAppSettingManagerStub },
                { provide: LaborEquipDatabasesConfig, useValue: { laborEquipDatabasesURI: "http://localhost:49792/laborequipdatabases" } },
                { provide: UnitService, useFactory: () => unitServiceMock },
                UnitRepository // Use the real UnitRepository with the mocked UnitService since that's easier to mock
            ]
        }).compileComponents();
    });

    beforeEach(() => {
        estimate = new Estimate('estimateId', 'estimateName');
        viewState = new ViewState();

        estimateDataAccess = new EstimateDataAccess(estimate, estimateServiceStub, estimateItemServiceStub, estimateTotalsServiceStub, wbsLoadSaveStub, estimateChangeNotifier);

        //settingsServiceFacade = Inject(SettingsServiceFacade);
        const trans = TestBed.inject(TranslocoService);
        const settingsStateService = TestBed.inject(StateService);
        const userAppSettingManager = TestBed.inject(UserAppSettingManager);
        const viewInfoLoader = new ViewInfoLoader(trans, userAppSettingManager, settingsStateService);
        const estimateLoader = new EstimateLoader();
        const formulaRepository = undefined; // TODOSS
        const takeoffCalculatorService = undefined; // TODOSS
        
        transition = new Transition(viewState, estimateLoader, formulaRepository, trans, viewInfoLoader, takeoffCalculatorService);
    });

    it('demoTest', () => {
      // See gotEstimateData
      const costTypes: CostTypeDto[] = getCostTypeDtos();
      const keyQuantityTypeDtos: KeyQuantityTypeDto[] = getKeyQuantityTypeDtos();
      const wbsHierarchies: WbsHierarchy[] = getWbsHierarchies();
      const wbsEstimateIntersectDtos: WbsEstimateIntersectDto[] = getWbsEstimateIntersectDtos();
      const estimateItemDtos: EstimateItemDto[] = getEstimateItemDtos();
      const projectViews: ProjectViewDto[] = getProjectViews();
      const totalsPageItemDtos: TotalsPageItemDto[] = getTotalsPageItemDtos();
      const labEqAllData: LabEqAllData = getLabEqAllData();

       //   // this has to be done before LabEq stuff!
    //   this.customAutoCompleteEditor.setCostTypes(costTypes);

      const keyQuantityTypes = keyQuantityTypeDtos
        .filter((dto) => !dto.isDeleted)
        .map((dto) => KeyQuantityType.fromDto(dto));
    //   this.customAutoCompleteEditor.setKeyQuantityTypes(this.keyQuantityTypes);

    //   this.setupEstimateDataAccess();

    //   this.estimateWbsItemsChange = new EstimateWbsItemsChange(this.estimateDataAccess, this.changeHelper);

    // from loadLabEqIntoEstimate
    estimate.labEqTrades.load(labEqAllData.trades);
    estimate.labEqCrews.load(labEqAllData.crews);
    estimate.labEqDatabases.load(labEqAllData.databases);
    estimate.labEqLaborRateTables.load(labEqAllData.rateTables);
    estimate.labEqEquipmentRateTables.load(labEqAllData.rateTables);
    estimate.labEqRateTableMembers.load(labEqAllData.rateTableMembers);
    
    transition.setEstimate(estimate, estimateDataAccess);

    // this.takeoffQuantityChange - Not set up

    estimate.units = TestBed.inject(UnitRepository).getRepositoryByKey(); // Load units into the estimate from the UnitRepository

    transition.setCostTypes(costTypes);
    transition.setKeyQuantityTypes(keyQuantityTypes);

    //need estimate id for filtering wbsTypes
    transition.setWbsHierarchies(wbsHierarchies, estimate.id);
    transition.setWbsEstimateIntersects(wbsEstimateIntersectDtos);
    transition.setTotalsPageItems(totalsPageItemDtos);

    const estimateItems = [];
    EstimateItemHelper.parseEstimateItems(estimate, estimateItemDtos as unknown[] as EstimateItem[], estimateItems); // TODOSS
    transition.setEstimateItems(estimateItems);  

    // TODOSS
    const repriceItemDisplayCategories = transition.getRepriceFieldDisplayCategories(
        estimate.costTypes.getAll(),
        estimate.wbsTypes.getAll()
      );
      
    //this.changeHelper.setEstimate(this.estimate);

    const views : ViewInfo[] = [];
    estimate.wbsHierarchies.forEach((wbsHierarchy) => {
      const viewInfo = transition.defaultTwineViews.createTotalsByWbsView(
        estimate.enableKeyQuantityTypes,
        wbsHierarchy
      );
      views.push(viewInfo);
    });

    expect(estimateItems[0].takeoffQuantity).toBe(10);

    // Labor (costTypeId='1'):  conversionFlags=0 (HasRate only, no ConversionZeroIsOne), conversion=0.2 (=2h/10ea)
    //   unitCost = rate(45) * conversion(0.2) = 9.0
    //   After qty 10→20: quantity = 0.2*20=4, total = 9*20=180
    // Material (costTypeId='2'): conversionFlags=1|2 (ConversionZeroIsOne|HasUnit), conversion=1, rate/unitCost=12.5, quantityAdjustment=0
    //   unitCost = 12.5, After qty 10→20: total = 12.5*20 = 250; quantity = 1*20 = 20 (ConversionZeroIsOne, rate non-zero)
    const laborUnitCost = 45 * 2 / 10;   // rate * (laborQty/takeoffQty) = 45 * 0.2 = 9
    const materialUnitCost = 12.5;
    const expectedItemValues: Partial<{
      takeoffQuantity:         number;
      takeoffQuantityAdjusted: number;
      totalUnitCost:           number;
      total:                   number;
      grossUnitCost:           number;
      grossTotal:              number;
      costs: {
        [costTypeCode: string]: Partial<{
          quantity:        number;
          quantityAdjusted:number;
          total:           number;
          totalAdjusted:   number;
          grossTotal:      number;
          grossUnitCost:   number;
        }>;
      };
    }> = {
      takeoffQuantity:          20,
      takeoffQuantityAdjusted:  20,
      totalUnitCost:            laborUnitCost + materialUnitCost,   // 9 + 12.5 = 21.5
      total:                    20 * (laborUnitCost + materialUnitCost), // 20 * 21.5 = 430
      grossUnitCost:            laborUnitCost + materialUnitCost,
      grossTotal:               20 * (laborUnitCost + materialUnitCost),
      costs: {
        'labor': { // HasRate, conversion=0.2 → quantity scales with takeoff
          quantity:         20 * (2 / 10),  // conversion(0.2) * newQty(20) = 4
          quantityAdjusted: 20 * (2 / 10),
          total:            laborUnitCost * 20,   // 9 * 20 = 180
          totalAdjusted:    laborUnitCost * 20,
          grossTotal:       laborUnitCost * 20,
          grossUnitCost:    laborUnitCost,         // 9
        },
        'material': { // ConversionZeroIsOne, conversion=1, rate=12.5 → qty = 1*20
          quantity:         20,    // conversion(1) * newQty(20) = 20
          quantityAdjusted: 20,
          total:            materialUnitCost * 20,   // 12.5 * 20 = 250
          totalAdjusted:    materialUnitCost * 20,
          grossTotal:       materialUnitCost * 20,
          grossUnitCost:    materialUnitCost,        // 12.5
        },
      },
    };

    const changed = viewState.applyUserChange(estimateItems[0], 'takeoffQuantity', 20.0, ChangeMethod.CellEdit);

    validateEstimateItem(estimateItems[0], expectedItemValues);
  })
});

function getCostTypeDtos(): CostTypeDto[] {
  return [
    {
      id: '1',
      code: 'labor',
      name: 'Labor',
      order: 1,
      iconName: 'user',
      costCategory: CostCategory.Labor,
      lastModified: undefined,
      quantityAdjustmentMethod: 1,
      costAdjustmentMethod: 1,
      conversionFlags: 0,
      displayNameCode: 'Crew',
      displayNameConversion: 'Productivity',
      displayNameConversionAdjusted: 'Productivity - Factored',
      displayNameConversionUnit: 'Productivity Unit',
      displayNameQuantity: 'Hours',
      displayNameQuantityAdjustment: 'Factor',
      displayNameQuantityAdjustmentMethod: '',
      displayNameQuantityAdjusted: 'Hours - Factored',
      displayNameUnit: '',
      displayNameRate: 'Rate',
      displayNameCostAdjustment: 'Adjustment',
      displayNameCostAdjustmentMethod: '',
      displayNameRateAdjusted: 'Rate - Adjusted',
      displayNameUnitCost: 'Unit Cost',
      displayNameUnitCostAdjusted: 'Unit Cost - Adjusted',
      displayNameTotal: 'Total',
      displayNameTotalAdjusted: 'Total - Adjusted',
      displayNameGrossUnitCost: 'Gross Unit Cost',
      displayNameGrossTotal: 'Gross Total',
    } as CostTypeDto,
    {
      id: '2',
      code: 'material',
      name: 'Material',
      order: 2,
      iconName: 'material_cost',
      costCategory: CostCategory.Material,
      lastModified: undefined,
      quantityAdjustmentMethod: 1,
      costAdjustmentMethod: 1,
      conversionFlags: 1 | 2,
      displayNameCode: 'Price Link',
      displayNameConversion: 'Conversion',
      displayNameConversionAdjusted: 'Conversion with Waste',
      displayNameConversionUnit: '',
      displayNameQuantity: 'Quantity',
      displayNameQuantityAdjustment: 'Waste',
      displayNameQuantityAdjustmentMethod: '',
      displayNameQuantityAdjusted: 'Quantity with Waste',
      displayNameUnit: 'Unit',
      displayNameRate: 'Price',
      displayNameCostAdjustment: 'Adjustment',
      displayNameCostAdjustmentMethod: '',
      displayNameRateAdjusted: 'Price - Adjusted',
      displayNameUnitCost: 'Unit Cost',
      displayNameUnitCostAdjusted: 'Unit Cost - Adjusted',
      displayNameTotal: 'Total',
      displayNameTotalAdjusted: 'Total - Adjusted',
      displayNameGrossUnitCost: 'Gross Unit Cost',
      displayNameGrossTotal: 'Gross Total',
    } as CostTypeDto,
  ];
}

function getKeyQuantityTypeDtos(): KeyQuantityTypeDto[] {
  return [
    {
      id: 'kqt-1',
      name: 'Pipe Length',
      createdBy: 'admin',
      createdById: 'user-1',
      created: new Date('2024-01-01'),
      lastModifiedBy: 'admin',
      lastModifiedById: 'user-1',
      lastModified: new Date('2024-01-01'),
      isDeleted: false,
    } as KeyQuantityTypeDto,
    {
      id: 'kqt-2',
      name: 'Duct Area',
      createdBy: 'admin',
      createdById: 'user-1',
      created: new Date('2024-01-01'),
      lastModifiedBy: 'admin',
      lastModifiedById: 'user-1',
      lastModified: new Date('2024-01-01'),
      isDeleted: false,
    } as KeyQuantityTypeDto,
  ];
}

function getWbsHierarchies(): WbsHierarchy[] {
  const hierId = 'wbs-hier-1';
  const wbsTypeDtos: WbsTypeDto[] = [
    {
      id: hierId,
      code: 'phase',
      name: 'Phase',
      order: 0,
      parentWorkBreakDownTypeId: hierId,
      rootWorkBreakDownTypeId: hierId,
      wbsTypeClient: WbsTypeClients.estimate,
      isJobCostCategory: false,
      isOnline: true,
      isDefault: false,
      wbses: [],
    } as WbsTypeDto,
    {
      id: 'wbs-type-1',
      code: 'task',
      name: 'Task',
      order: 1,
      parentWorkBreakDownTypeId: hierId,
      rootWorkBreakDownTypeId: hierId,
      wbsTypeClient: WbsTypeClients.estimate,
      isJobCostCategory: false,
      isOnline: true,
      isDefault: false,
      wbses: [
        {
          id: 'wbs-item-1',
          code: 'T01',
          name: 'Rough-In',
          keyQuantityType: '',
          unit: 'EA',
          parentWorkBreakDownId: undefined,
          workBreakDownTypeId: 'wbs-type-1',
          rootWorkBreakDownTypeId: hierId,
          lastModified: undefined,
          lastModifiedBy: '',
        } as WbsItemDto,
        {
          id: 'wbs-item-2',
          code: 'T02',
          name: 'Finish',
          keyQuantityType: '',
          unit: 'EA',
          parentWorkBreakDownId: undefined,
          workBreakDownTypeId: 'wbs-type-1',
          rootWorkBreakDownTypeId: hierId,
          lastModified: undefined,
          lastModifiedBy: '',
        } as WbsItemDto,
      ],
    } as WbsTypeDto,
  ];
  return WbsHierarchy.getHierarchiesFromWbsTypeDtos(wbsTypeDtos);
}

function getWbsEstimateIntersectDtos(): WbsEstimateIntersectDto[] {
  return [];
}

function getEstimateItemDtos(): EstimateItemDto[] {
  const makeItem = (
    id: string,
    code: string,
    description: string,
    takeoffQuantity: number,
    wbsItemId: string,
    laborQuantity: number,
    laborRate: number,
    materialQuantity: number,
    materialRate: number,
  ): EstimateItemDto => ({
    id,
    customerId: 'customer-1',
    applicationId: 'app-1',
    isDeleted: false,
    lastModified: new Date('2024-01-01'),
    lastModifiedBy: 'admin',
    lastModifiedById: 'user-1',
    created: new Date('2024-01-01'),
    createdBy: 'admin',
    createdById: 'user-1',
    costLibraryId: '',
    costLibraryItemId: '',
    estimateId: 'estimateId',
    formulaId: '',
    parentItemId: '',
    assemblyHeaderId: '',
    assemblyMemberId: '',
    order: 0,
    code,
    description,
    takeoffQuantity,
    takeoffUnit: 'EA',
    keyQuantityType: '',
    takeoffQuantityAdjusted: takeoffQuantity,
    takeoffQuantityMultiplier: 1,
    totalUnitCost: laborRate + materialRate,
    total: takeoffQuantity * (laborRate + materialRate),
    grossUnitCost: laborRate + materialRate,
    grossTotal: takeoffQuantity * (laborRate + materialRate),
    partNumber: '',
    priceCode: '',
    note: '',
    memo: '',
    imageId: '',
    imageName: '',
    isTaxable: true,
    workBreakDownIds: { 'wbs-type-1': wbsItemId },
    canvasLinks: {},
    passesByNumber: {},
    takeoffId: '',
    costs: {
      // Keyed by cost type CODE (matches CostTypeDto.code used for costItemsByCode lookup)
      'labor': {
        code: '',
        costTypeId: '1',
        costCenterId: '',
        jobCostCategoryId: '',
        costCategory: 'Labor',
        // For HasRate (labor): conversion represents hours-per-unit-of-takeoff.
        // conversion=0.2 means 2h labor per 10 EA takeoff → unitCost = rate(45) * 0.2 = 9
        conversion: laborQuantity / takeoffQuantity,
        conversionAdjusted: laborQuantity / takeoffQuantity,
        quantity: laborQuantity,
        quantityAdjustment: 0,
        quantityAdjustmentMethod: 1,
        quantityAdjusted: laborQuantity,
        unit: '',
        rate: laborRate,
        rateAdjusted: laborRate,
        costAdjustment: 0,
        costAdjustmentMethod: 1,
        unitCost: laborRate * laborQuantity / takeoffQuantity,
        unitCostAdjusted: laborRate * laborQuantity / takeoffQuantity,
        total: laborQuantity * laborRate,
        totalAdjusted: laborQuantity * laborRate,
        grossTotal: laborQuantity * laborRate,
        grossUnitCost: laborRate * laborQuantity / takeoffQuantity,
        flags: 0,
        labEqDatabaseId: '',
        labEqRateTableName: '',
        labEqRateTableColumnName: '',
      } as CostItemDto,
      'material': {
        code: '',
        costTypeId: '2',
        costCenterId: '',
        jobCostCategoryId: '',
        costCategory: 'Material',
        conversion: 1,
        conversionAdjusted: 1,
        quantity: materialQuantity,
        quantityAdjustment: 0,
        quantityAdjustmentMethod: 1,
        quantityAdjusted: materialQuantity,
        unit: 'EA',
        rate: materialRate,
        rateAdjusted: materialRate,
        costAdjustment: 0,
        costAdjustmentMethod: 1,
        unitCost: materialRate,
        unitCostAdjusted: materialRate,
        total: materialQuantity * materialRate,
        totalAdjusted: materialQuantity * materialRate,
        grossTotal: materialQuantity * materialRate,
        grossUnitCost: materialRate,
        flags: 3,
        labEqDatabaseId: '',
        labEqRateTableName: '',
        labEqRateTableColumnName: '',
      } as CostItemDto,
    },
  });

  return [
    makeItem('ei-1', '100', '3" PVC Pipe',        10, 'wbs-item-1', 2.0, 45.00, 10, 12.50),
    makeItem('ei-2', '101', '4" PVC Elbow 90°',    4, 'wbs-item-1', 0.5, 45.00,  4,  8.75),
    makeItem('ei-3', '102', '3" Gate Valve',        2, 'wbs-item-1', 1.0, 45.00,  2, 35.00),
    makeItem('ei-4', '200', 'Copper Coupling 1/2"', 8, 'wbs-item-2', 0.3, 48.00,  8,  4.20),
    makeItem('ei-5', '201', 'Soldering Flux',       2, 'wbs-item-2', 0.2, 48.00,  2,  6.00),
  ];
}

function getProjectViews(): ProjectViewDto[] {
  return [];
}

function getTotalsPageItemDtos(): TotalsPageItemDto[] {
  return [
    {
      id: 'tpi-net-costs',
      name: 'Net Costs',
      estimateId: 'estimateId',
      type: TotalsPageItemType.NetCosts,
      rowType: 0,
      calcType: MarkupCalcType.Percent,
      value: 0,
      tag: '',
      active: true,
      allocatable: false,
      applyToOnlyTaxableItems: false,
      excludeFromReports: false,
      compoundingSubtotal: false,
      restrictToCostTypes: [],
      applyToMarkupsAndTotals: [],
      conditions: [],
      colorItemText: '',
      colorItemBkgd: '',
      isDeleted: false,
      order: 0,
      lastModified: undefined,
      lastModifiedBy: '',
      lastModifiedById: '',
      created: undefined,
      createdBy: '',
      createdById: '',
    } as TotalsPageItemDto,
    {
      id: 'tpi-overhead',
      name: 'Overhead',
      estimateId: 'estimateId',
      type: TotalsPageItemType.Markup,
      rowType: 0,
      calcType: MarkupCalcType.Percent,
      value: 10,
      tag: '',
      active: true,
      allocatable: true,
      applyToOnlyTaxableItems: false,
      excludeFromReports: false,
      compoundingSubtotal: false,
      restrictToCostTypes: [],
      applyToMarkupsAndTotals: ['tpi-net-costs'],
      conditions: [],
      colorItemText: '',
      colorItemBkgd: '',
      isDeleted: false,
      order: 1,
      lastModified: undefined,
      lastModifiedBy: '',
      lastModifiedById: '',
      created: undefined,
      createdBy: '',
      createdById: '',
    } as TotalsPageItemDto,
    {
      id: 'tpi-subtotal',
      name: 'Subtotal',
      estimateId: 'estimateId',
      type: TotalsPageItemType.Subtotal,
      rowType: 0,
      calcType: MarkupCalcType.Percent,
      value: 0,
      tag: '',
      active: true,
      allocatable: false,
      applyToOnlyTaxableItems: false,
      excludeFromReports: false,
      compoundingSubtotal: false,
      restrictToCostTypes: [],
      applyToMarkupsAndTotals: ['tpi-net-costs', 'tpi-overhead'],
      conditions: [],
      colorItemText: '',
      colorItemBkgd: '',
      isDeleted: false,
      order: 2,
      lastModified: undefined,
      lastModifiedBy: '',
      lastModifiedById: '',
      created: undefined,
      createdBy: '',
      createdById: '',
    } as TotalsPageItemDto,
    {
      id: 'tpi-grand-total',
      name: 'Grand Total',
      estimateId: 'estimateId',
      type: TotalsPageItemType.GrandTotal,
      rowType: 0,
      calcType: MarkupCalcType.Percent,
      value: 0,
      tag: '',
      active: true,
      allocatable: false,
      applyToOnlyTaxableItems: false,
      excludeFromReports: false,
      compoundingSubtotal: false,
      restrictToCostTypes: [],
      applyToMarkupsAndTotals: [],
      conditions: [],
      colorItemText: '',
      colorItemBkgd: '',
      isDeleted: false,
      order: 3,
      lastModified: undefined,
      lastModifiedBy: '',
      lastModifiedById: '',
      created: undefined,
      createdBy: '',
      createdById: '',
    } as TotalsPageItemDto,
  ];
}

function getLabEqAllData(): LabEqAllData {
  return {
    databases: [],
    trades: [],
    crews: [],
    rateTables: [],
    rateTableMembers: []
  };
}

/**
 * Validates that the actual EstimateItem matches all fields specified in expectedValues.
 * Top-level scalar fields are compared directly; nested cost items are validated per costTypeId key.
 */
function validateEstimateItem(
  item: EstimateItem,
  expectedValues: Record<string, any>
): void {
  const { costs: expectedCosts, ...topLevelFields } = expectedValues;

  for (const [field, expected] of Object.entries(topLevelFields)) {
    expect(item[field])
      .withContext(`EstimateItem.${field}`)
      .toBeCloseTo(expected, 0.001);
  }

  if (expectedCosts) {
    for (const [costTypeCode, costFields] of Object.entries(expectedCosts as Record<string, Record<string, number>>)) {
      const costItem = item.costItemsByCode?.[costTypeCode];
      expect(costItem).withContext(`CostItem for costTypeCode='${costTypeCode}'`).toBeDefined();
      if (!costItem) continue;

      for (const [field, expected] of Object.entries(costFields)) {
        expect(costItem[field])
          .withContext(`CostItem[costTypeCode='${costTypeCode}'].${field}`)
          .toBeCloseTo(expected, 0.001);
      }
    }
  }
}

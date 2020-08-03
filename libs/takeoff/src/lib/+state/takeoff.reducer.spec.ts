import {
  UnloadTakeoff,
  AddTakeoffCanvasCommand,
  ClearTakeoffCanvasCommand,
  TakeoffRecordsLoaded,
  NewRunStarted,
  NewRunCancelled,
  NewRunEnded,
  UpdateNewRunQuantity,
  NewRunUpdated,
  CollapseTicksheetPanel,
  UniqueLuckinsTakeoffItemsLoaded,
  NewLuckinsTakeoffItemAdded,
  ResetCustomSize,
  TakeoffSetCustomSize,
  UpdateNewRunSize,
  DeleteTakeoff,
  EndNewRun,
  SaveTakeoff
} from './takeoff.actions';
import { takeoffReducer } from './takeoff.reducer';
import { TakeoffViewModel, TakeoffDataModel, AuditTrailRecord, TakeoffState, TakeoffView, initialTakeoffState, CanvasCommand,
  COMMAND, TOOL_TYPE, TOOL_CATEGORY, CanvasObject, CANVAS_OBJECT_TYPE, CANVAS_OBJECT_GROUP_TYPE, UniqueTakeoffs } from '@hcworkspace/data-models/estimate-models';

describe('Takeoff Reducer', () => {
  const getTakeoffId = it => it['id'];
  let createTakeoff;

  function getMockTakeoffVM(): TakeoffViewModel {
    return {
      groupId: 'groupId',
      itemId: 'objectGroupId',
      auditType: 'composite',
      primaryPayload: null,
      secondaryPayload: getMockAuditTrailRecord()
    };
  }

  function createTakeoffViewMock() {
    const createTakeoffModelMock1: TakeoffDataModel = {
      groupId: '123',
      itemId: '123',
      auditType: '123',
      primaryPayload: '{}',
      secondaryPayload: '{}'
    };

    const createTakeoffModelMock2: TakeoffDataModel = {
      groupId: '125',
      itemId: '125',
      auditType: '125',
      primaryPayload: '{}',
      secondaryPayload: '{}'
    };

    const takeoffViewModelList: TakeoffDataModel[] = new Array<TakeoffDataModel>();
    takeoffViewModelList.push(createTakeoffModelMock1);
    takeoffViewModelList.push(createTakeoffModelMock2);
    const createTakeoffView = {
      auditList: takeoffViewModelList,
      takeoffRecords: [],
      canvasRecords: [],
      totalPrice: 2,
      totalLabor: 4,
      message: 'success'
    };

    return createTakeoffView;
  }

  function getMockAuditTrailRecord(): AuditTrailRecord {
    return {
      takeoffId: 'takeoffId',
      id: 'id', //matches groupId in canvasObject
      quantity: 0,
      isValid: false,
      systemColor: 'color',
      systemId: 'sysId',
      systemName: 'sysName',
      picklistId: 'picklistId',
      picklistName: 'picklistName',
      jobItem: false,
      itemId: 'itemId',
      flatId: 'flatId',
      fittingEntryId: 'fitEntId',
      type: 'type',
      customItem: false,
      sizeId: 'sizeId',
      unitPrice: 0,
      unitLabor: 0,
      itemName: 'itemName',
      materialName: 'matName',
      itemType: 'itemType',
      manufacturerName: 'manufacName',
      userQuantityEdit: false,
      drawingName: 'drawName',
      estimateId: 'estId',
      priceTotal: 0,
      laborTotal: 0,
      sortOrder: null,
      version: 0
    };
  }

  beforeEach(() => {
    createTakeoff = (id: string, name = ''): TakeoffState => ({
      list: null,
      loaded: false,
      footerLaborTotal: null,
      footerPriceTotal: null,
      canvasMetrics: [],
      auditTrail: [],
      newRun: null,
      takeoffSaving: false,
      takeoffDeleting: false,
      runActive: false,
      runValid: false,
      isTicksheetCollapsed: false,
      uniqueLuckinsTakeoffItems: [],
      customSize :null
    });
  });

  describe('valid Takeoff actions ', () => {
    it('should return a TakeoffView', () => {
      const takeoffViewModelMock: TakeoffView = <any>{};

      const action = new TakeoffRecordsLoaded(takeoffViewModelMock);
      const result: TakeoffState = takeoffReducer(initialTakeoffState, action);
      expect(result).toBeDefined();
    });

    it('should clear takeoff state if UnloadTakeoff action is executed', () => {
      const action = new UnloadTakeoff();
      const result: TakeoffState = takeoffReducer(initialTakeoffState, action);
      expect(result.loaded).toBe(false);
      expect(result.list.length).toBe(0);
    });

    it('should add a new takeoff command if addTakeoffCanvasCommand action is executed.', () => {
      const newCommand: CanvasCommand = {
        id: '1',
        command: COMMAND.changeTool,
        type: TOOL_TYPE.annotation,
        category: TOOL_CATEGORY.annotations
      };
      const action = new AddTakeoffCanvasCommand(newCommand);
      const result: TakeoffState = takeoffReducer(initialTakeoffState, action);

      expect(result.activeCommand.id).toBe('1');
    });

    it('should remove a takeoff command if clearTakeoffCanvasCommand action is executed', () => {
      const newCommand: CanvasCommand = {
        id: '1',
        command: COMMAND.changeTool,
        type: TOOL_TYPE.annotation,
        category: TOOL_CATEGORY.annotations
      };
      const action = new AddTakeoffCanvasCommand(newCommand);
      const result: TakeoffState = takeoffReducer(initialTakeoffState, action);

      expect(result.activeCommand.id).toBe('1');

      const removeAction = new ClearTakeoffCanvasCommand('1');
      const newState: TakeoffState = takeoffReducer(result, removeAction);
      expect(newState.activeCommand).toBe(null);
    });

    it('should create a new takeoff run audit trail object when a run is started', () => {
      const newTakeoff: TakeoffViewModel = getMockTakeoffVM();
      const action = new NewRunStarted(newTakeoff);
      const result: TakeoffState = takeoffReducer(initialTakeoffState, action);
      expect(result.newRun).toBeTruthy(true);
    });

    it('should update the new takeoff run audit trail object when a run is updated', () => {
      const newTakeoff: TakeoffViewModel = getMockTakeoffVM();
      const action = new NewRunStarted(newTakeoff);
      const result: TakeoffState = takeoffReducer(initialTakeoffState, action);
      expect(result.newRun).toBeTruthy(true);
    });

    it('should clear the new takeoff audit trail object when a run is cancelled', () => {
      const newTakeoff: TakeoffViewModel = getMockTakeoffVM();
      const action = new NewRunStarted(newTakeoff);
      const result: TakeoffState = takeoffReducer(initialTakeoffState, action);
      expect(result.newRun).toBeTruthy(true);

      const clearAction = new NewRunCancelled();
      const newResult: TakeoffState = takeoffReducer(initialTakeoffState, clearAction);
      expect(newResult.newRun).toBeNull();
    });

    it('should clear the new takeoff audit trail object when a run is ended', () => {
      const newTakeoff: TakeoffViewModel = getMockTakeoffVM();
      const takeoffViewMock = createTakeoffViewMock();
      const action = new NewRunStarted(newTakeoff);
      const result: TakeoffState = takeoffReducer(initialTakeoffState, action);
      expect(result.newRun).toBeTruthy(true);

      const clearAction = new NewRunEnded(takeoffViewMock, true, null);
      const newResult: TakeoffState = takeoffReducer(result, clearAction);
      expect(newResult.newRun).toBeNull();
    });

    it('should update the new takeoff audit trail object when RunQuantityFromCanvasUpdated and is US license', () => {
      const newTakeoff: TakeoffViewModel = getMockTakeoffVM();
      const action = new NewRunStarted(newTakeoff);
      const newState: TakeoffState = takeoffReducer(initialTakeoffState, action);
      expect(newState.newRun).toBeTruthy(true);
      expect(newState.newRun.secondaryPayload.quantity).toBe(0);

      const updateAction = new UpdateNewRunQuantity(50, false);
      const newResult: TakeoffState = takeoffReducer(newState, updateAction);
      expect(newResult.newRun.secondaryPayload.quantity).toBe(50);
    });

    it('should update the new takeoff audit trail object when RunQuantityFromCanvasUpdated and is UK license', () => {
      const newTakeoff: TakeoffViewModel = getMockTakeoffVM();
      const action = new NewRunStarted(newTakeoff);
      const newState: TakeoffState = takeoffReducer(initialTakeoffState, action);
      newState.newRun.secondaryPayload.unitPrice = 12;

      expect(newState.newRun).toBeTruthy(true);
      expect(newState.newRun.secondaryPayload.quantity).toBe(0);

      const toUpdateQuantity = 100;
      const updateAction = new UpdateNewRunQuantity(toUpdateQuantity, true);
      const newResult: TakeoffState = takeoffReducer(newState, updateAction);

      expect(newResult.newRun.secondaryPayload.quantity).toBe(toUpdateQuantity);
      expect(newResult.runValid).toBe(true);
    });

    it('should update the new takeoff audit trail object when RunQuantityFromCanvasUpdated and is UK license - custom items', () => {
      const newTakeoff: TakeoffViewModel = getMockTakeoffVM();
      const action = new NewRunStarted(newTakeoff);
      const newState: TakeoffState = takeoffReducer(initialTakeoffState, action);
      newState.newRun.secondaryPayload.customItem = true;

      expect(newState.newRun).toBeTruthy(true);
      expect(newState.newRun.secondaryPayload.quantity).toBe(0);

      const toUpdateQuantity = 100;
      const updateAction = new UpdateNewRunQuantity(toUpdateQuantity, true);
      const newResult: TakeoffState = takeoffReducer(newState, updateAction);

      expect(newResult.newRun.secondaryPayload.quantity).toBe(toUpdateQuantity);
      expect(newResult.runValid).toBe(true);
    });

    it('should set the uniqueLuckinsTakeoffItems on UniqueLuckinsTakeoffItemsLoaded', () => {
      const state = {
        uniqueLuckinsTakeoffItems: []
      };

      const result = takeoffReducer(
        <any>state,
        new UniqueLuckinsTakeoffItemsLoaded(<UniqueTakeoffs[]>[
          {
            fittingEntryId: '123',
            unitPrice: 2,
            unitLabor: 1
          }
        ])
      );

      expect(result.uniqueLuckinsTakeoffItems).toEqual(
        jasmine.arrayContaining(<UniqueTakeoffs[]>[
          {
            fittingEntryId: '123',
            unitPrice: 2,
            unitLabor: 1
          }
        ])
      );
    });

    it('should add new item in uniqueLuckinsTakeoffItems on NewLuckinsTakeoffItemAdded', () => {
      const state = {
        uniqueLuckinsTakeoffItems: [{ fittingEntryId: '123', unitPrice: 2, unitLabor: 1 }]
      };

      const result = takeoffReducer(
        <any>state,
        new NewLuckinsTakeoffItemAdded(<UniqueTakeoffs>{
          fittingEntryId: '1456',
          unitPrice: 3,
          unitLabor: 0
        })
      );

      expect(result.uniqueLuckinsTakeoffItems).toEqual(
        jasmine.arrayContaining(<UniqueTakeoffs[]>[
          {
            fittingEntryId: '123',
            unitPrice: 2,
            unitLabor: 1
          },
          {
            fittingEntryId: '1456',
            unitPrice: 3,
            unitLabor: 0
          }
        ])
      );
    });

    it('should return runValid true when NewRunUpdated and is US license', () => {
      const newTakeoff: TakeoffViewModel = getMockTakeoffVM();
      const action = new NewRunStarted(newTakeoff);
      const newState: TakeoffState = takeoffReducer(initialTakeoffState, action);
      newState.newRun.secondaryPayload = {
        takeoffId: 'takeoff Id',
        quantity: 1,
        systemId: 'systemId',
        picklistId: 'picklistId',
        sizeId: '1/2',
        fittingEntryId:'123'
      };

      const updateAction = new NewRunUpdated(newState.newRun.secondaryPayload, newState.canvasMetrics , false);
      const newResult: TakeoffState = takeoffReducer(newState, updateAction);

      expect(newResult.runValid).toBe(true);
    });

    it('should return runValid true when NewRunUpdated and is UK license', () => {
      const newTakeoff: TakeoffViewModel = getMockTakeoffVM();
      const action = new NewRunStarted(newTakeoff);
      const newState: TakeoffState = takeoffReducer(initialTakeoffState, action);
      newState.newRun.secondaryPayload = {
        unitPrice: 77,
        takeoffId: 'takeoff Id',
        quantity: 1,
        systemId: 'systemId',
        picklistId: 'picklistId',
        sizeId: '1/2',
        fittingEntryId:'123'
      };

      const updateAction = new NewRunUpdated(newState.newRun.secondaryPayload, newState.canvasMetrics , true);
      const newResult: TakeoffState = takeoffReducer(newState, updateAction);

      expect(newResult.runValid).toBe(true);
    });

    it('should return runValid true when NewRunUpdated and is customItem and UK license', () => {
      const newTakeoff: TakeoffViewModel = getMockTakeoffVM();
      const action = new NewRunStarted(newTakeoff);
      const newState: TakeoffState = takeoffReducer(initialTakeoffState, action);
      newState.newRun.secondaryPayload = {
        customItem: true,
        takeoffId: 'takeoff Id',
        quantity: 1,
        systemId: 'systemId',
        picklistId: 'picklistId',
        sizeId: '1/2',
        fittingEntryId:'123'
      };

      const updateAction = new NewRunUpdated(newState.newRun.secondaryPayload, newState.canvasMetrics , true);
      const newResult: TakeoffState = takeoffReducer(newState, updateAction);

      expect(newResult.runValid).toBe(true);
    });

    it('should return runValid false for unitPrice set to null when NewRunUpdated and is UK license', () => {
      const newTakeoff: TakeoffViewModel = getMockTakeoffVM();
      const action = new NewRunStarted(newTakeoff);
      const newState: TakeoffState = takeoffReducer(initialTakeoffState, action);
      newState.newRun.secondaryPayload = {
        unitPrice: null,
        takeoffId: 'takeoff Id',
        quantity: 1,
        systemId: 'systemId',
        picklistId: 'picklistId',
        sizeId: '1/2',
        fittingEntryId:'123'
      };

      const updateAction = new NewRunUpdated(newState.newRun.secondaryPayload, newState.canvasMetrics , true);
      const newResult: TakeoffState = takeoffReducer(newState, updateAction);

      expect(newResult.runValid).toBe(false);
    });

    it('should return runValid true for unitPrice set to 0 when NewRunUpdated and is UK license', () => {
      const newTakeoff: TakeoffViewModel = getMockTakeoffVM();
      const action = new NewRunStarted(newTakeoff);
      const newState: TakeoffState = takeoffReducer(initialTakeoffState, action);
      newState.newRun.secondaryPayload = {
        unitPrice: 0,
        takeoffId: 'takeoff Id',
        quantity: 1,
        systemId: 'systemId',
        picklistId: 'picklistId',
        sizeId: '1/2',
        fittingEntryId:'123'
      };

      const updateAction = new NewRunUpdated(newState.newRun.secondaryPayload, newState.canvasMetrics , true);
      const newResult: TakeoffState = takeoffReducer(newState, updateAction);

      expect(newResult.runValid).toBe(true);
    });

    it('should update the isTicksheetCollapsed state property if CollapseTicksheetPanel action is executed with its payload.', () => {
      [true, false].forEach(payload => {
        const action = new CollapseTicksheetPanel(payload);
        const result: TakeoffState = takeoffReducer(initialTakeoffState, action);

        expect(result.isTicksheetCollapsed).toBe(payload);
      })
    });


    it('should clear the new takeoff customize object after  why new custom size it was used and i want to reset the state', () => {

      const newTakeoff: TakeoffViewModel = getMockTakeoffVM();
      const newRunStartedAction = new NewRunStarted(newTakeoff);
      const newState: TakeoffState = takeoffReducer(initialTakeoffState, newRunStartedAction);
      newState.newRun.secondaryPayload.unitPrice = 12;
      expect(newState.customSize).toBeNull();

      const size = "1";
      const updateAction = new TakeoffSetCustomSize(size);
      const newResult: TakeoffState = takeoffReducer(newState, updateAction);

      expect(newResult.customSize.customSize).toBe(size);
      expect(newResult.customSize.isCustomSizeCreated).toBe(true);

      const resetCustomSizeAction = new ResetCustomSize();
      const newResultCustomSize: TakeoffState = takeoffReducer(initialTakeoffState, resetCustomSizeAction);
      expect(newResultCustomSize.customSize).toBeNull();
    });


    it('should set  takeoffDeleting  on true  when delete the takeoff', () => {
      const deleteAction = new DeleteTakeoff(null);
      const newResult: TakeoffState = takeoffReducer(initialTakeoffState, deleteAction);
      expect(newResult.takeoffDeleting).toBeTruthy(true);
    });

    it('should set  takeoffSaving  on true  when  the item is saved', () => {
      const endNewRunAction = new EndNewRun(true, null);
      const newResult: TakeoffState = takeoffReducer(initialTakeoffState, endNewRunAction);
      expect(newResult.takeoffSaving).toBeTruthy(true);
    });

    it('should set  takeoffSaving  on true  when the   save takeoff item is started', () => {
      const newTakeoff: TakeoffViewModel = getMockTakeoffVM();
      const saveTakeoffAction = new SaveTakeoff(newTakeoff, 1);
      const newResult: TakeoffState = takeoffReducer(initialTakeoffState, saveTakeoffAction);
      expect(newResult.takeoffSaving).toBeTruthy(true);
    });


    it('should add customSize object when custom size is added', () => {
      const newTakeoff: TakeoffViewModel = getMockTakeoffVM();
      const newRunStartedAction = new NewRunStarted(newTakeoff);
      const newState: TakeoffState = takeoffReducer(initialTakeoffState, newRunStartedAction);
      newState.newRun.secondaryPayload.unitPrice = 12;

      expect(newState.newRun).toBeTruthy(true);
      expect(newState.newRun.secondaryPayload.quantity).toBe(0);

      const size = "1";
      const updateAction = new TakeoffSetCustomSize(size);
      const newResult: TakeoffState = takeoffReducer(newState, updateAction);

      expect(newResult.customSize.customSize).toBe(size);
      expect(newResult.customSize.isCustomSizeCreated).toBe(true);
    });

    it('should update newRun secondaryPayload sizeId when a custom size  is added', () => {
      const newTakeoff: TakeoffViewModel = getMockTakeoffVM();
      const newRunStartedAction = new NewRunStarted(newTakeoff);
      const newState: TakeoffState = takeoffReducer(initialTakeoffState, newRunStartedAction);
      newState.newRun.secondaryPayload.unitPrice = 12;

      expect(newState.newRun).toBeTruthy(true);
      expect(newState.newRun.secondaryPayload.quantity).toBe(0);

      const size = "1";
      const updateAction = new UpdateNewRunSize(size);
      const newResult: TakeoffState = takeoffReducer(newState, updateAction);

      expect(newResult.newRun.secondaryPayload.sizeId).toBe(size);
    });


  });

  describe('unknown action', () => {
    it('should return the initial state', () => {
      const action = {} as any;
      const result = takeoffReducer(initialTakeoffState, action);

      expect(result).toBe(initialTakeoffState);
    });
  });
});

function defineMockData() {
  class SecondaryPayload implements AuditTrailRecord {
    takeoffId: string;
    id: string; //matches groupId in canvasObject
    quantity: number;
    isValid: boolean;
    systemColor: string;
    systemId: string;
    systemName: string;
    picklistId: string;
    picklistName: string;
    jobItem: boolean;
    itemId: string;
    flatId: string;
    fittingEntryId: string;
    type: string;
    customItem: boolean;
    sizeId: string;
    unitPrice: number;
    unitLabor: number;
    itemName: string;
    materialName: string;
    itemType: string;
    manufacturerName: string;
    userQuantityEdit: boolean;
    drawingName: string;
    estimateId: string;
    priceTotal: number;
    laborTotal: number;
    sortOrder: Date;
    version: number;
  }

  const secondaryPayload1 = new SecondaryPayload();
  (secondaryPayload1.id = '123'),
    (secondaryPayload1.takeoffId = '123'),
    (secondaryPayload1.isValid = true),
    (secondaryPayload1.jobItem = true),
    (secondaryPayload1.picklistName = '123'),
    (secondaryPayload1.flatId = '123'),
    (secondaryPayload1.systemId = '123'),
    (secondaryPayload1.systemName = '123'),
    (secondaryPayload1.systemColor = '123'),
    (secondaryPayload1.picklistId = '123'),
    (secondaryPayload1.itemId = '123'),
    (secondaryPayload1.fittingEntryId = '123'),
    (secondaryPayload1.sizeId = '123'),
    (secondaryPayload1.quantity = 1),
    (secondaryPayload1.unitPrice = 1),
    (secondaryPayload1.unitLabor = 1),
    (secondaryPayload1.priceTotal = 1),
    (secondaryPayload1.laborTotal = 1),
    (secondaryPayload1.estimateId = '123'),
    (secondaryPayload1.drawingName = '123'),
    (secondaryPayload1.materialName = '123'),
    (secondaryPayload1.itemType = '123'),
    (secondaryPayload1.userQuantityEdit = false),
    (secondaryPayload1.manufacturerName = '123');
  secondaryPayload1.priceTotal = 0;
  secondaryPayload1.laborTotal = 0;

  class CanvasObjectModel implements CanvasObject {
    type: CANVAS_OBJECT_TYPE;
    version?: number;
    originX?: string;
    originY?: string;
    left?: number;
    top?: number;
    width?: number;
    height?: number;
    fill?: string;
    stroke?: string;
    strokeWidth?: number;
    strokeDashArray?: any;
    strokeLineCap?: string;
    strokeLineJoin?: string;
    strokeMiterLimit?: number;
    radius?: number;
    scaleX?: number;
    scaleY?: number;
    angle?: number;
    flipX?: boolean;
    flipY?: boolean;
    opacity?: number;
    shadow?: any;
    visible?: boolean;
    clipTo?: any;
    backgroundColor?: string;
    fillRule?: string;
    paintFirst?: string;
    globalCompositeOperation?: any;
    transformMatrix?: any;
    skewX?: number;
    skewY?: number;
    text?: string;
    fontSize?: string;
    fontFamily?: string;
    drawingId?: string;
    jobId?: string;
    id: string;
    userId?: string;
    userName?: string;
    groupId?: string;
    groupType?: CANVAS_OBJECT_GROUP_TYPE;
    takeoffId?: string;
    workspaceId?: string;
    ordinal?: number;
    adder?: number;
    apprentice?: boolean;
    counted?: boolean;
    elevation?: number;
    rawLength?: number;
    length?: number;
    locked?: boolean;
    isoLength?: number;
    detailScaleMultiplier?: any;
    isIsometric?: boolean;
    linePattern?: any;
    hidden?: boolean;
    baseStroke?: string;
    baseVertexStroke?: string;
    baseFill?: string;
    baseStrokeDashArray?: null;
    styleId?: string;
    layerId?: string;
    layer?: string;
    industry?: string;
    lineEnding?: string;
    takeoffItem?: any;
    x1?: number;
    x2?: number;
    y1?: number;
    y2?: number;
  }
  const canvasObjectModelMock1 = new CanvasObjectModel();

  (canvasObjectModelMock1.type = CANVAS_OBJECT_TYPE.amorphousVertex),
    (canvasObjectModelMock1.originX = ''),
    (canvasObjectModelMock1.originY = ''),
    (canvasObjectModelMock1.left = 0),
    (canvasObjectModelMock1.top = 0),
    (canvasObjectModelMock1.width = 0),
    (canvasObjectModelMock1.height = 0),
    (canvasObjectModelMock1.fill = ''),
    (canvasObjectModelMock1.stroke = ''),
    (canvasObjectModelMock1.strokeWidth = 0),
    (canvasObjectModelMock1.strokeDashArray = null),
    (canvasObjectModelMock1.strokeLineCap = ''),
    (canvasObjectModelMock1.strokeLineJoin = ''),
    (canvasObjectModelMock1.strokeMiterLimit = 0),
    (canvasObjectModelMock1.radius = 0),
    (canvasObjectModelMock1.scaleX = 0),
    (canvasObjectModelMock1.scaleY = 0),
    (canvasObjectModelMock1.angle = 0),
    (canvasObjectModelMock1.flipX = false),
    (canvasObjectModelMock1.flipY = false),
    (canvasObjectModelMock1.opacity = 0),
    (canvasObjectModelMock1.shadow = null),
    (canvasObjectModelMock1.visible = false),
    (canvasObjectModelMock1.clipTo = null),
    (canvasObjectModelMock1.backgroundColor = ''),
    (canvasObjectModelMock1.fillRule = ''),
    (canvasObjectModelMock1.paintFirst = ''),
    (canvasObjectModelMock1.globalCompositeOperation = null),
    (canvasObjectModelMock1.transformMatrix = null),
    (canvasObjectModelMock1.skewX = 0),
    (canvasObjectModelMock1.skewY = 0),
    (canvasObjectModelMock1.text = ''),
    (canvasObjectModelMock1.fontSize = ''),
    (canvasObjectModelMock1.fontFamily = ''),
    (canvasObjectModelMock1.drawingId = ''),
    (canvasObjectModelMock1.jobId = ''),
    (canvasObjectModelMock1.id = ''),
    (canvasObjectModelMock1.userId = ''),
    (canvasObjectModelMock1.userName = ''),
    (canvasObjectModelMock1.groupId = ''),
    (canvasObjectModelMock1.groupType = CANVAS_OBJECT_GROUP_TYPE.arrowLine),
    (canvasObjectModelMock1.takeoffId = ''),
    (canvasObjectModelMock1.workspaceId = ''),
    (canvasObjectModelMock1.ordinal = 0),
    (canvasObjectModelMock1.adder = 0),
    (canvasObjectModelMock1.apprentice = false),
    (canvasObjectModelMock1.counted = false),
    (canvasObjectModelMock1.elevation = 0),
    (canvasObjectModelMock1.rawLength = 0),
    (canvasObjectModelMock1.length = 0),
    (canvasObjectModelMock1.locked = false),
    (canvasObjectModelMock1.isoLength = 0),
    (canvasObjectModelMock1.detailScaleMultiplier = null),
    (canvasObjectModelMock1.isIsometric = false),
    (canvasObjectModelMock1.linePattern = null),
    (canvasObjectModelMock1.hidden = false),
    (canvasObjectModelMock1.baseStroke = ''),
    (canvasObjectModelMock1.baseVertexStroke = ''),
    (canvasObjectModelMock1.baseFill = ''),
    (canvasObjectModelMock1.baseStrokeDashArray = null);
  (canvasObjectModelMock1.styleId = ''),
    (canvasObjectModelMock1.layerId = ''),
    (canvasObjectModelMock1.layer = ''),
    (canvasObjectModelMock1.industry = ''),
    (canvasObjectModelMock1.lineEnding = ''),
    (canvasObjectModelMock1.takeoffItem = null),
    (canvasObjectModelMock1.x1 = 0),
    (canvasObjectModelMock1.x2 = 0),
    (canvasObjectModelMock1.y1 = 0),
    (canvasObjectModelMock1.y2 = 0);

  const canvasObjectMockList = new Array<CanvasObject>();
  canvasObjectMockList.push(canvasObjectModelMock1);

  class CreateTakeoffView implements TakeoffView {
    auditList: TakeoffDataModel[];
    takeoffRecords: string[];
    canvasRecords: string[];
    totalPrice: number;
    totalLabor: number;
    message: string;
  }
  class CreateTakeoffModel implements TakeoffDataModel {
    groupId: string;
    itemId: string;
    auditType: string;
    primaryPayload: '{}';
    secondaryPayload: '{}';
  }
}

import { UnloadTakeoff, AddTakeoffCanvasCommand, ClearTakeoffCanvasCommand, TakeoffRecordsLoaded } from './takeoff.actions';
import {
  TakeoffState,
  initialTakeoffState,
  takeoffReducer
} from './takeoff.reducer';
import { CanvasCommand, COMMAND, TOOL_TYPE, TOOL_CATEGORY } from './models/canvasCommand';
import { CANVAS_OBJECT_GROUP_TYPE, CanvasObject, AuditTrailRecord, CANVAS_OBJECT_TYPE } from './interfaces/canvasObjects';
import { TakeoffView, TakeoffDataModel } from './models/takeoff-model';

describe('Takeoff Reducer', () => {
  const getTakeoffId = it => it['id'];
  let createTakeoff;

  beforeEach(() => {
    createTakeoff = (id: string, name = ''): TakeoffState => ({
      list: null,
      loaded: false,
      footerLaborTotal: null,
      footerPriceTotal: null,
      canvasMetrics: [],
      auditTrail: [],
      takeoffSaving: false,
      takeoffDeleting: false
    });
  });

  describe('valid Takeoff actions ', () => {
    it('should return a TakeoffView', () => {
      const takeoffViewModelMock: TakeoffView = <any>{  };

      const action = new TakeoffRecordsLoaded(takeoffViewModelMock);
      const result: TakeoffState = takeoffReducer(initialTakeoffState, action);
      expect(result).toBeDefined();
    });

    it('should clear takeoff state if UnloadTakeoff action is executed', () => {
      const action = new UnloadTakeoff();
      const result: TakeoffState = takeoffReducer(initialTakeoffState, action);
      expect(result.loaded).toBe(false);
      expect(result.list.length).toBe(0);
    })

    it('should add a new takeoff command if addTakeoffCanvasCommand action is executed.', () => {
      const newCommand: CanvasCommand = {
        id: '1', command: COMMAND.changeTool,
        type: TOOL_TYPE.annotation,
        category: TOOL_CATEGORY.annotations
      };
      const action = new AddTakeoffCanvasCommand(newCommand);
      const result: TakeoffState = takeoffReducer(initialTakeoffState, action);

      expect(result.canvasCommands.length).toBe(1);
      expect(result.activeCommand.id).toBe('1');
    })

    it('should remove a takeoff command if clearTakeoffCanvasCommand action is executed', () => {
      const newCommand: CanvasCommand = {
        id: '1', command: COMMAND.changeTool,
        type: TOOL_TYPE.annotation,
        category: TOOL_CATEGORY.annotations
      };
      const action = new AddTakeoffCanvasCommand(newCommand);
      const result: TakeoffState = takeoffReducer(initialTakeoffState, action);

      expect(result.canvasCommands.length).toBe(1);
      expect(result.activeCommand.id).toBe('1');

      const removeAction = new ClearTakeoffCanvasCommand('1');
      const newState: TakeoffState = takeoffReducer(result, removeAction);
      expect(newState.canvasCommands.length).toBe(0);
      expect(newState.activeCommand).toBe(undefined);

    })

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
secondaryPayload1.id = '123',
secondaryPayload1.takeoffId = '123',
secondaryPayload1.isValid = true,
secondaryPayload1.jobItem = true,
secondaryPayload1.picklistName = '123',
secondaryPayload1.flatId = '123',
secondaryPayload1.systemId = '123',
secondaryPayload1.systemName = '123',
secondaryPayload1.systemColor = '123',
secondaryPayload1.picklistId = '123',
secondaryPayload1.itemId = '123',
secondaryPayload1.fittingEntryId = '123',
secondaryPayload1.sizeId = '123',
secondaryPayload1.quantity = 1,
secondaryPayload1.unitPrice = 1,
secondaryPayload1.unitLabor = 1,
secondaryPayload1.priceTotal = 1,
secondaryPayload1.laborTotal = 1,
secondaryPayload1.estimateId = '123',
secondaryPayload1.drawingName = '123',
secondaryPayload1.materialName = '123',
secondaryPayload1.itemType = '123',
secondaryPayload1.userQuantityEdit = false,
secondaryPayload1.manufacturerName = '123';
secondaryPayload1.priceTotal = 0;
secondaryPayload1.laborTotal=  0;

  class CanvasObjectModel implements CanvasObject {
    type: import("./interfaces/canvasObjects").CANVAS_OBJECT_TYPE;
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
    groupType?: import("./interfaces/canvasObjects").CANVAS_OBJECT_GROUP_TYPE;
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

  canvasObjectModelMock1.type = CANVAS_OBJECT_TYPE.amorphousVertex,
    canvasObjectModelMock1.originX = '',
    canvasObjectModelMock1.originY = '',
    canvasObjectModelMock1.left = 0,
    canvasObjectModelMock1.top = 0,
    canvasObjectModelMock1.width = 0,
    canvasObjectModelMock1.height = 0,
    canvasObjectModelMock1.fill = '',
    canvasObjectModelMock1.stroke = '',
    canvasObjectModelMock1.strokeWidth = 0,
    canvasObjectModelMock1.strokeDashArray = null,
    canvasObjectModelMock1.strokeLineCap = '',
    canvasObjectModelMock1.strokeLineJoin = '',
    canvasObjectModelMock1.strokeMiterLimit = 0,
    canvasObjectModelMock1.radius = 0,
    canvasObjectModelMock1.scaleX = 0,
    canvasObjectModelMock1.scaleY = 0,
    canvasObjectModelMock1.angle = 0,
    canvasObjectModelMock1.flipX = false,
    canvasObjectModelMock1.flipY = false,
    canvasObjectModelMock1.opacity = 0,
    canvasObjectModelMock1.shadow = null,
    canvasObjectModelMock1.visible = false,
    canvasObjectModelMock1.clipTo = null,
    canvasObjectModelMock1.backgroundColor = '',
    canvasObjectModelMock1.fillRule = '',
    canvasObjectModelMock1.paintFirst = '',
    canvasObjectModelMock1.globalCompositeOperation = null,
    canvasObjectModelMock1.transformMatrix = null,
    canvasObjectModelMock1.skewX = 0,
    canvasObjectModelMock1.skewY = 0,
    canvasObjectModelMock1.text = '',
    canvasObjectModelMock1.fontSize = '',
    canvasObjectModelMock1.fontFamily = '',
    canvasObjectModelMock1.drawingId = '',
    canvasObjectModelMock1.jobId = '',
    canvasObjectModelMock1.id = '',
    canvasObjectModelMock1.userId = '',
    canvasObjectModelMock1.userName = '',
    canvasObjectModelMock1.groupId = '',
    canvasObjectModelMock1.groupType = CANVAS_OBJECT_GROUP_TYPE.arrowLine,
    canvasObjectModelMock1.takeoffId = '',
    canvasObjectModelMock1.workspaceId = '',
    canvasObjectModelMock1.ordinal = 0,
    canvasObjectModelMock1.adder = 0,
    canvasObjectModelMock1.apprentice = false,
    canvasObjectModelMock1.counted = false,
    canvasObjectModelMock1.elevation = 0,
    canvasObjectModelMock1.rawLength = 0,
    canvasObjectModelMock1.length = 0,
    canvasObjectModelMock1.locked = false,
    canvasObjectModelMock1.isoLength = 0,
    canvasObjectModelMock1.detailScaleMultiplier = null,
    canvasObjectModelMock1.isIsometric = false,
    canvasObjectModelMock1.linePattern = null,
    canvasObjectModelMock1.hidden = false,
    canvasObjectModelMock1.baseStroke = '',
    canvasObjectModelMock1.baseVertexStroke = '',
    canvasObjectModelMock1.baseFill = '',
    canvasObjectModelMock1.baseStrokeDashArray = null;
    canvasObjectModelMock1.styleId = '',
    canvasObjectModelMock1.layerId = '',
    canvasObjectModelMock1.layer = '',
    canvasObjectModelMock1.industry = '',
    canvasObjectModelMock1.lineEnding = '',
    canvasObjectModelMock1.takeoffItem = null,
    canvasObjectModelMock1.x1 = 0,
    canvasObjectModelMock1.x2 = 0,
    canvasObjectModelMock1.y1 = 0,
    canvasObjectModelMock1.y2 = 0;

  const canvasObjectMockList = new Array<CanvasObject>();
  canvasObjectMockList.push(canvasObjectModelMock1);

  class CreateTakeoffView implements TakeoffView
  {
      auditList: TakeoffDataModel[];
      takeoffRecords: string[];
      canvasRecords: string[];
      totalPrice: number;
      totalLabor: number;
      message: string;
  }
  class CreateTakeoffModel implements TakeoffDataModel  {
    groupId: string;
    itemId: string;
    auditType: string;
    primaryPayload: '{}';
    secondaryPayload: '{}'
  }

  const createTakeoffModelMock1 = new CreateTakeoffModel();
    createTakeoffModelMock1.groupId = '123',
    createTakeoffModelMock1.itemId = '123',
    createTakeoffModelMock1.auditType = '123',
    createTakeoffModelMock1.primaryPayload = '{}',
    createTakeoffModelMock1.secondaryPayload = '{}';

  const createTakeoffModelMock2 = new CreateTakeoffModel();

    createTakeoffModelMock2.groupId = '123',
    createTakeoffModelMock2.itemId = '123',
    createTakeoffModelMock2.auditType = '123',
    createTakeoffModelMock2.primaryPayload = '{}'
    createTakeoffModelMock2.secondaryPayload = '{}'

  const takeoffViewModelList: TakeoffDataModel [] = new Array<TakeoffDataModel >();
  takeoffViewModelList.push(createTakeoffModelMock1);
  takeoffViewModelList.push(createTakeoffModelMock2);

  let createTakeoffViewMock: TakeoffView  = new CreateTakeoffView();
  createTakeoffViewMock = 
  {
      auditList:takeoffViewModelList,
      takeoffRecords: [],
      canvasRecords:[],
      totalPrice:2,
      totalLabor: 4,
      message: 'success'
  }
  return createTakeoffViewMock;
}

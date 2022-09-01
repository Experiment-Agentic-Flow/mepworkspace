import { TestBed } from '@angular/core/testing';
import { Observable, of } from 'rxjs';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';
import { NxModule } from '@nrwl/angular';
import { DataPersistence } from '@nrwl/angular';
import { hot, cold, getTestScheduler } from 'jasmine-marbles';
import { TakeoffEffects } from './takeoff.effects';
import {
  LoadTakeoff,
  TakeoffRecordsLoaded,
  NewRunUpdated,
  AddTakeoffCanvasCommand,
  NewRunEnded,
  SaveTakeoff,
  NewRunStarted,
  NewRunCancelled,
  TakeoffSaved,
  TakeoffSaveError,
  LoadUniqueLuckinsTakeoffItems,
  AddNewLuckinsTakeoffItem,
  NewLuckinsTakeoffItemAdded,
  UniqueLuckinsTakeoffItemsLoaded,
  TakeoffLoadError,
  StartNewRun,
} from './takeoff.actions';
import { TakeoffService } from '../services/takeoff.service';
import { LogsFacade } from '@hcworkspace/shared/legacy/logger';
import { ToolsService } from '@hcworkspace/shared/canvas-framework/feature';
import {
  TakeoffDataModel,
  TakeoffView,
  TakeoffViewModel,
  AuditTrailRecord,
  UniqueTakeoffs,
} from '@hcworkspace/data-models/estimate-models';
import { provideMockStore } from '@ngrx/store/testing';
import {
  CanvasCommand,
  CanvasObject,
  CANVAS_OBJECT_GROUP_TYPE,
  CANVAS_OBJECT_TYPE,
  COMMAND,
  TOOL_CATEGORY,
  TOOL_TYPE,
} from '@hcworkspace/shared/canvas-framework/model';

describe('TakeoffEffects', () => {
  let actions$: Observable<any>;
  let effects: TakeoffEffects;

  const mockTakeoffService = jasmine.createSpyObj('TakeoffService', ['getAllTakeoffByDrawingId']);
  mockTakeoffService.getAllTakeoffByDrawingId.and.returnValue(of(new Array<TakeoffDataModel>()));
  const TakeoffDataModelMock = defineMockData();

  const takeoffViewMock: TakeoffView = {
    auditList: TakeoffDataModelMock,
    takeoffRecords: [],
    canvasRecords: [],
    totalPrice: 2,
    totalLabor: 2,
    message: 'success',
  };

  const mockAddRunCommand = getMockAddRunCommand();
  const mockCancelRunCommand = getMockCancelRunCommand();
  const mockEndRunCommand = getMockEndRunCommand();

  const mockToolsService = jasmine.createSpyObj('ToolsService', ['buildCommand']);

  const takeoffServiceStub: TakeoffService = <any>{
    saveTakeoffRecords() {
      return of();
    },
    getAllTakeoffRecordsByDrawingId() {
      return of(takeoffViewMock);
    },
    getUniqueTakeoffForUkEstimate() {},
    createNewRun() {
      return;
    },
  };

  const initialState = {
    takeoff: {
      list: [<any>{ itemId: 'item1', groupOrder: 2, primaryPayload: null, secondaryPayload: null, customSize: null }],
      auditTrail: [<any>{ id: 'item1' }],
      uniqueLuckinsTakeoffItems: [
        { fittingEntryId: '222', unitPrice: 1.5, unitLabor: 0.5 },
        { fittingEntryId: '236', unitPrice: 2.1, unitLabor: 3 },
      ],
    },
    estimates: {
      selectedId: 'item1',
    },
  };

  beforeEach(() => {
    const logsFacade: LogsFacade = <any>{
      get allLogs$() {
        return;
      },
      loadUserLogs() {},
      saveLog(op, msg) {},
    };

    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [
        TakeoffEffects,
        DataPersistence,
        { provide: TakeoffService, useFactory: () => takeoffServiceStub },
        { provide: ToolsService, useValue: mockToolsService },
        { provide: LogsFacade, useFactory: () => logsFacade },
        provideMockActions(() => actions$),
        provideMockStore({ initialState }),
      ],
    });

    effects = TestBed.inject(TakeoffEffects);
  });

  describe('loadTakeoff$', () => {
    it('should work', () => {
      actions$ = hot('-a-|', { a: new LoadTakeoff('abc') });
      expect(effects.loadTakeoff$).toBeObservable(hot('-a-|', { a: new TakeoffRecordsLoaded(takeoffViewMock) }));
    });

    it('should emit TakeoffLoadError when an error occurs', () => {
      actions$ = hot('-a-|', { a: new LoadTakeoff('abc') });

      const takeoffService = TestBed.inject(TakeoffService);
      spyOn(takeoffService, 'getAllTakeoffRecordsByDrawingId').and.returnValue(cold('#', {}, 'error!'));

      effects = TestBed.inject(TakeoffEffects);

      expect(effects.loadTakeoff$).toBeObservable(
        hot('-a-|', {
          a: new TakeoffLoadError('error!'),
        })
      );
    });
  });

  describe('runStarted$', () => {
    it('should work', () => {
      mockToolsService.buildCommand.and.returnValue(of(mockAddRunCommand));
      actions$ = hot('-a-|', { a: new NewRunStarted(getMockTakeoffVM()) });
      expect(effects.runStarted$).toBeObservable(hot('-a-|', { a: new AddTakeoffCanvasCommand(mockAddRunCommand) }));
    });

    it('should emit TakeoffLoadError when an error occurs', () => {
      actions$ = hot('-a-|', { a: new NewRunStarted(getMockTakeoffVM()) });
      mockToolsService.buildCommand.and.returnValue(cold('#', {}, 'error!'));
      effects = TestBed.inject(TakeoffEffects);

      expect(effects.runStarted$).toBeObservable(
        hot('-a-|', {
          a: new TakeoffLoadError('error!'),
        })
      );
    });
  });

  describe('startRun$', () => {
    it('should work', () => {
      const newRun: TakeoffViewModel = {
        groupId: 'drawing-id',
        itemId: 'item-id',
        auditType: 'composite',
        primaryPayload: null,
        secondaryPayload: <any>{},
      };

      const takeoffService = TestBed.inject(TakeoffService);
      spyOn(takeoffService, 'createNewRun').and.returnValue(newRun);

      actions$ = hot('-a-|', { a: new StartNewRun('drawing-id', 'estimate-id', true) });
      expect(effects.startRun$).toBeObservable(hot('-a-|', { a: new NewRunStarted(newRun) }));
    });
  });

  xdescribe('runUpdated$', () => {
    it('should work', () => {
      mockToolsService.buildCommand.and.returnValue(of(mockAddRunCommand));
      actions$ = hot('-a-|', { a: new NewRunUpdated(getMockAuditTrailRecord(), getMockCanvasMetrics(), false) });
      expect(effects.runStarted$).toBeObservable(hot('-a-|', { a: new AddTakeoffCanvasCommand(mockAddRunCommand) }));
    });
  });

  describe('runEnded$', () => {
    it('should work', () => {
      mockToolsService.buildCommand.and.returnValue(of(mockEndRunCommand));
      actions$ = hot('-a-|', { a: new NewRunEnded(null, true, null) });
      expect(effects.runEnded$).toBeObservable(hot('-a-|', { a: new AddTakeoffCanvasCommand(mockEndRunCommand) }));
    });

    it('should emit TakeoffLoadError when an error occurs', () => {
      actions$ = hot('-a-|', { a: new NewRunEnded(null, true, null) });
      mockToolsService.buildCommand.and.returnValue(cold('#', {}, 'error!'));
      effects = TestBed.inject(TakeoffEffects);

      expect(effects.runEnded$).toBeObservable(
        hot('-a-|', {
          a: new TakeoffLoadError('error!'),
        })
      );
    });
  });

  describe('runCancelled$', () => {
    it('should work', () => {
      mockToolsService.buildCommand.and.returnValue(of(mockCancelRunCommand));
      actions$ = hot('-a-|', { a: new NewRunCancelled() });
      expect(effects.runCancelled$).toBeObservable(
        hot('-a-|', { a: new AddTakeoffCanvasCommand(mockCancelRunCommand) })
      );
    });

    it('should emit TakeoffLoadError when an error occurs', () => {
      actions$ = hot('-a-|', { a: new NewRunCancelled() });
      mockToolsService.buildCommand.and.returnValue(cold('#', {}, 'error!'));
      effects = TestBed.inject(TakeoffEffects);

      expect(effects.runCancelled$).toBeObservable(
        hot('-a-|', {
          a: new TakeoffLoadError('error!'),
        })
      );
    });
  });

  describe('saveTakeoff$', () => {
    it('should return TakeoffSaved action', () => {
      actions$ = hot('a', { a: new SaveTakeoff(<any>{ itemId: 'item1', groupOrder: undefined }, 1) });

      const takeoffService = TestBed.inject(TakeoffService);
      spyOn(takeoffService, 'saveTakeoffRecords').and.returnValue(of(<any>{ itemId: 'item1', groupOrder: 3 }));

      effects = TestBed.inject(TakeoffEffects);

      expect(effects.saveTakeoff$).toBeObservable(
        hot('a', { a: new TakeoffSaved(<any>{ itemId: 'item1', groupOrder: 3 }, 1) })
      );
    });

    it('should call saveTakeoffRecords with given object', () => {
      actions$ = hot('a', {
        a: new SaveTakeoff(<any>{ groupId: 'a1', groupOrder: undefined, itemId: 'item1', auditType: '' }, 1),
      });

      const takeoffService = TestBed.inject(TakeoffService);
      spyOn(takeoffService, 'saveTakeoffRecords').and.returnValue(cold('a|', {}));

      effects = TestBed.inject(TakeoffEffects);

      effects.saveTakeoff$.subscribe();
      getTestScheduler().flush();

      expect(takeoffService.saveTakeoffRecords).toHaveBeenCalledWith({
        groupId: 'a1',
        groupOrder: 2,
        itemId: 'item1',
        auditType: '',
        primaryPayload: undefined,
        secondaryPayload: '{"id":"item1","estimateId":"item1"}',
      });
    });

    it('should not assign group order if there is no AuditTrail/SecondaryPayload', () => {
      const CanvasObject = new Array<CanvasObject>();
      const primaryPayloadObj = CanvasObject;
      actions$ = hot('a', {
        a: new SaveTakeoff(
          <any>{ groupId: 'a1', groupOrder: undefined, auditType: '', primaryPayload: primaryPayloadObj },
          1
        ),
      });

      const takeoffService = TestBed.inject(TakeoffService);
      spyOn(takeoffService, 'saveTakeoffRecords').and.returnValue(cold('a|', {}));

      effects = TestBed.inject(TakeoffEffects);

      effects.saveTakeoff$.subscribe();
      getTestScheduler().flush();

      expect(takeoffService.saveTakeoffRecords).toHaveBeenCalledWith({
        groupId: 'a1',
        groupOrder: undefined,
        itemId: undefined,
        auditType: '',
        primaryPayload: '[]',
        secondaryPayload: undefined,
      });
    });

    it('should emit TakeoffSaveError when an error occurs', () => {
      actions$ = hot('a', { a: new SaveTakeoff(<any>{ itemId: 'item1', groupOrder: undefined }, 1) });

      const takeoffService = TestBed.inject(TakeoffService);
      spyOn(takeoffService, 'saveTakeoffRecords').and.returnValue(cold('#', {}, 'error!'));

      effects = TestBed.inject(TakeoffEffects);

      expect(effects.saveTakeoff$).toBeObservable(
        hot('a', {
          a: new TakeoffSaveError('error!'),
        })
      );
    });
  });

  describe('getTakeoffList$', () => {
    it('should return a TakeoffListLoaded action with the payload that include a takeoff list', () => {
      const takeoffService = TestBed.inject(TakeoffService);

      const uniqueLuckinsTakeoffItems = [
        { fittingEntryId: '123', unitPrice: 1, unitLabor: 1 },
        { fittingEntryId: '345', unitPrice: 2, unitLabor: 0 },
      ];

      const takeoffListResponse = cold('a', { a: uniqueLuckinsTakeoffItems });
      spyOn(takeoffService, 'getUniqueTakeoffForUkEstimate').and.returnValue(takeoffListResponse);

      actions$ = hot('-a', { a: new LoadUniqueLuckinsTakeoffItems('estimate-id') });
      effects = TestBed.inject(TakeoffEffects);

      expect(effects.getUniqueLuckinsTakeoffItems$).toBeObservable(
        hot('-a', { a: new UniqueLuckinsTakeoffItemsLoaded(uniqueLuckinsTakeoffItems) })
      );
    });

    it('should emit an ApiErrorEstimates when an error occurs', () => {
      actions$ = hot('a', { a: new LoadUniqueLuckinsTakeoffItems(<any>{}) });

      const takeoffService = TestBed.inject(TakeoffService);
      spyOn(takeoffService, 'getUniqueTakeoffForUkEstimate').and.returnValue(cold('#', {}, 'error!'));

      effects = TestBed.inject(TakeoffEffects);

      expect(effects.getUniqueLuckinsTakeoffItems$).toBeObservable(hot('a', { a: new TakeoffLoadError('error!') }));
    });
  });

  describe('addNewTakeoffItem$', () => {
    it('should return a NewTakeoffItemAdded action with the payload that include a takeoff item', () => {
      const takeoffLuckinsItem: UniqueTakeoffs = { fittingEntryId: '1235', unitPrice: 1, unitLabor: 1 };

      actions$ = hot('-a', { a: new AddNewLuckinsTakeoffItem(takeoffLuckinsItem) });
      effects = TestBed.inject(TakeoffEffects);

      expect(effects.addNewTakeoffItem$).toBeObservable(
        hot('-a', { a: new NewLuckinsTakeoffItemAdded(takeoffLuckinsItem) })
      );
    });
  });

  function getMockTakeoffVM(): TakeoffViewModel {
    return {
      groupId: 'groupId',
      itemId: 'objectGroupId',
      auditType: 'composite',
      primaryPayload: null,
      secondaryPayload: getMockAuditTrailRecord(),
    };
  }

  function getMockAddRunCommand(): CanvasCommand {
    const command: CanvasCommand = {
      id: 'id', // single use commands need a guid so we can remove them easily after execution
      type: TOOL_TYPE.simple,
      command: COMMAND.changeTool,
      commandArgs: 'args',
      category: TOOL_CATEGORY.singleUseCommand,
      name: 'name',
      cssIcon: 'icon',
      enabled: true,
    };
    return command;
  }

  function getMockEndRunCommand(): CanvasCommand {
    const command: CanvasCommand = {
      id: 'id', // single use commands need a guid so we can remove them easily after execution
      type: TOOL_TYPE.simple,
      command: COMMAND.endRun,
      commandArgs: 'args',
      category: TOOL_CATEGORY.singleUseCommand,
      name: 'name',
      cssIcon: 'icon',
      enabled: true,
    };
    return command;
  }

  function getMockCancelRunCommand(): CanvasCommand {
    const command: CanvasCommand = {
      id: 'id', // single use commands need a guid so we can remove them easily after execution
      type: TOOL_TYPE.simple,
      command: COMMAND.cancelRun,
      commandArgs: 'args',
      category: TOOL_CATEGORY.singleUseCommand,
      name: 'name',
      cssIcon: 'icon',
      enabled: true,
    };
    return command;
  }

  function getMockAuditTrailRecord(): AuditTrailRecord {
    return {
      takeoffId: 'takeoffId',
      id: 'id', //matches groupId in canvasObject
      quantity: 0,
      isValid: true,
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
      version: 0,
    };
  }

  function getMockCanvasMetrics(): CanvasObject[] {
    return [
      { type: CANVAS_OBJECT_TYPE.circle, id: 'takeoffId' },
      { type: CANVAS_OBJECT_TYPE.line, id: 'takeoffId' },
    ];
  }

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
      totalIsoLength?: number;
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
      (canvasObjectModelMock1.totalIsoLength = 0),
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

    const createTakeoffModelMock1 = new CreateTakeoffModel();
    (createTakeoffModelMock1.groupId = '123'),
      (createTakeoffModelMock1.itemId = '123'),
      (createTakeoffModelMock1.auditType = '123'),
      (createTakeoffModelMock1.primaryPayload = '{}'),
      (createTakeoffModelMock1.secondaryPayload = '{}');

    const createTakeoffModelMock2 = new CreateTakeoffModel();

    (createTakeoffModelMock2.groupId = '123'),
      (createTakeoffModelMock2.itemId = '123'),
      (createTakeoffModelMock2.auditType = '123'),
      (createTakeoffModelMock2.primaryPayload = '{}');
    createTakeoffModelMock2.secondaryPayload = '{}';

    const takeoffViewModelList: TakeoffDataModel[] = new Array<TakeoffDataModel>();
    takeoffViewModelList.push(createTakeoffModelMock1);
    takeoffViewModelList.push(createTakeoffModelMock2);

    return takeoffViewModelList;
  }
});

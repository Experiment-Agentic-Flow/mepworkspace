import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { readFirst } from '@nrwl/nx/testing';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';
import { NxModule } from '@nrwl/nx';
import { TakeoffEffects } from './takeoff.effects';
import { TakeoffFacade } from './takeoff.facade';
import { TakeoffRecordsLoaded } from './takeoff.actions';
import { takeoffReducer } from './takeoff.reducer';
import { PersistConfigService } from '../../../../persist/src/lib/config/services/persist-config.service';
import { of, EMPTY } from 'rxjs';
import { TakeoffService } from '../services/takeoff.service';
import { LogsFacade } from '@hcworkspace/logger';
import { TakeoffState, initialTakeoffState, TakeoffDataModel, AuditTrailRecord, TakeoffView, CanvasObject,
  CANVAS_OBJECT_TYPE, CANVAS_OBJECT_GROUP_TYPE } from '@hcworkspace/data-models/estimate-models';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { takeoffQuery } from './takeoff.selectors';
import { DateutilsService } from '@hcworkspace/utils-common';



interface TestSchema {
  takeoff: TakeoffState;
}

describe('TakeoffFacade', () => {

  let facade: TakeoffFacade;
  let store: Store<TestSchema>;
  let createTakeoff;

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
      isTicksheetCollapsed: false
    });
  });

  describe('used in NgModule', () => {


    beforeEach(() => {

      const logsFacade: LogsFacade = <any> {
        get allLogs$() {return;},
        loadUserLogs() {},
        saveLog(op, msg) {}
      }

      @NgModule({
        imports: [
          TranslocoTestingModule,
          StoreModule.forFeature('takeoff', takeoffReducer, { initialState: initialTakeoffState }),
          EffectsModule.forFeature([TakeoffEffects])
        ],
        providers: [
          { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false }} },
          TakeoffFacade,
          { provide: LogsFacade, useFactory: () => logsFacade},
          { provide: PersistConfigService, useValue: {} },
        ]
      })
      class CustomFeatureModule { }

      const takeoffViewMock: TakeoffView = { auditList: null,
        takeoffRecords: [],
        canvasRecords:  [],
        totalPrice: 2,
        totalLabor: 2,
        message: 'success'};
      const mockTakeoffService = jasmine.createSpyObj('TakeoffService', ['getAllTakeoffByDrawingId']);
      mockTakeoffService.getAllTakeoffByDrawingId.and.returnValue(of(new Array<TakeoffDataModel>()));

      const mockTakeoffService2 = jasmine.createSpyObj('TakeoffService', ['getAllTakeoffRecordsByDrawingId']);
      mockTakeoffService2.getAllTakeoffRecordsByDrawingId.and.returnValue(of(takeoffViewMock));

      @NgModule({
        imports: [
          NxModule.forRoot(),
          StoreModule.forRoot({}),
          EffectsModule.forRoot([]),
          CustomFeatureModule
        ]
      })
      class RootModule { }
      TestBed.configureTestingModule({
        imports: [
          RootModule
        ],
        providers: [
          { provide: TakeoffService, useValue: mockTakeoffService2 }
        ]
      });

      store = TestBed.get(Store);
      facade = TestBed.get(TakeoffFacade);
    });

    /**
     * The initially generated facade::loadAll() returns empty array
     */
    it('loadAll() should return empty list with loaded == true', async done => {
      try {
        let takeOffViewMock = await readFirst(facade.allTakeoff$);
        let footerPriceTotal = await readFirst(facade.footerPriceTotal$);
        let footerLaborTotal = await readFirst(facade.footerLaborTotal$);
        expect(takeOffViewMock).toBeFalsy;

        expect(footerPriceTotal).toBe(0);
        expect(footerLaborTotal).toBe(0);
        facade.loadAll('123');
        takeOffViewMock = await readFirst(facade.allTakeoff$);

        footerPriceTotal = await readFirst(facade.footerPriceTotal$);
        footerLaborTotal = await readFirst(facade.footerLaborTotal$);

        expect(takeOffViewMock).toBeDefined

        expect(footerPriceTotal).toBe(2);
        expect(footerLaborTotal).toBe(2);
        done();
      } catch (err) {
        done.fail(err);
      }
    });

    /**
     * Use `TakeoffLoaded` to manually submit list for state management
     */
    it('allTakeoff$ should return the TakeoffView', async done => {
      try {

        const TakeoffViewMock: TakeoffView = defineMockData();

        let takeoffViewMock = await readFirst(facade.allTakeoff$);
        let footerPriceTotal = await readFirst(facade.footerPriceTotal$);
        let footerLaborTotal = await readFirst(facade.footerLaborTotal$);

        expect(takeoffViewMock).toBeNull;
        expect(footerPriceTotal).toBe(0);
        expect(footerLaborTotal).toBe(0);
        store.dispatch(
          //new TakeoffLoaded([createTakeoff('AAA'), createTakeoff('BBB')])
          new TakeoffRecordsLoaded(TakeoffViewMock)
        );

        takeoffViewMock = await readFirst(facade.allTakeoff$);
        footerPriceTotal = await readFirst(facade.footerPriceTotal$);
        footerLaborTotal = await readFirst(facade.footerLaborTotal$);


        expect(takeoffViewMock).toBeDefined;
        expect(Number(footerPriceTotal)).toEqual(2.00);
        expect(Number(footerLaborTotal)).toEqual(2.000);
        done();
      } catch (err) {
        done.fail(err);
      }
    });

    it('collapseTicksheetPanel() should return isTickSheetCollapsed', () => {
      const datautilsService: DateutilsService = <any>{};

      spyOn(store, 'select').and.callFake(selector => {
        if (selector === takeoffQuery.getIsTicksheetCollapsed) {
          return of(true);
        }
        return EMPTY;
      });

      const subject = new TakeoffFacade(store, datautilsService);
      subject.collapseTicksheetPanel(true);

      const emits = [];
      subject.isTicksheetCollapsed$.subscribe((status: boolean) => {
        emits.push(status);
      });

      expect(emits[0]).toEqual(true);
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
    primaryPayload: '[{}]';
    secondaryPayload: '{}'
  }

  const createTakeoffModelMock1 = new CreateTakeoffModel();
    createTakeoffModelMock1.groupId = '123',
    createTakeoffModelMock1.itemId = '123',
    createTakeoffModelMock1.auditType = '123',
    createTakeoffModelMock1.primaryPayload = '[{}]',
    createTakeoffModelMock1.secondaryPayload = '{}';

  const createTakeoffModelMock2 = new CreateTakeoffModel();

    createTakeoffModelMock2.groupId = '123',
    createTakeoffModelMock2.itemId = '123',
    createTakeoffModelMock2.auditType = '123',
    createTakeoffModelMock2.primaryPayload = '[{}]'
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
      totalLabor: 2,
      message: 'success'
  }
  return createTakeoffViewMock;
}


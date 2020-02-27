import { PersistConfigService, EstimatesFacade, PicklistsFacade } from '@hcworkspace/persist';
import { MockComponent } from 'ng-mocks';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { TakeoffComponent } from './takeoff.component';
import { CanvasModule, ToolsService, CanvasCommand, TOOL_TYPE, COMMAND, TOOL_CATEGORY, CanvasCommandRequest, CANVAS_CALLBACK, KEY_BINDING_ACTION } from '@hcworkspace/canvas';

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
import { IMEPCanvas, MEPCanvas } from '../../../../../canvas/src/lib/interfaces/IMEPCanvas';
import { FormsModule, NG_ASYNC_VALIDATORS, AbstractControl } from '@angular/forms';
import {
  TakeoffFacade
} from '@hcworkspace/persist';
import { StoreModule, Store } from '@ngrx/store';
import { takeoffReducer, initialTakeoffState } from '@hcworkspace/persist';

import { of, Observable } from 'rxjs';
import { DrawingScaleComponent, DrawingsFacade, DrawingListComponent, FileUploadComponent } from '@hcworkspace/drawings';
import { DrawingSelectComponent } from '@hcworkspace/drawings';
import { RouterTestingModule } from '@angular/router/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { Routes } from '@angular/router';
import { HotkeysService } from 'angular2-hotkeys';
import { Component, Directive, Input, forwardRef } from '@angular/core';
import { NgSelectModule } from '@ng-select/ng-select';
import { DrawingRotationComponent } from '@hcworkspace/drawings'
import { DrawingListItemComponent } from '@hcworkspace/drawings'
import { LogsFacade } from '@hcworkspace/logger';
import { ContentDataService } from '@hcworkspace/content-data';
import { MockStore } from '@ngrx/store/testing';
import * as helper from '@angular/common';
import { TranslocoTestingModule, TranslocoService } from '@ngneat/transloco';
import { Currency } from '@hcworkspace/utils-common';
import { StateService } from '@hcworkspace/takeoff';
import { TicksheetService } from '../../services/ticksheet.service';
import { TakeoffTicksheetComponent } from '../../components/takeoff-ticksheet/takeoff-ticksheet.component';
import { TicksheetTotalsComponent } from '../../components/ticksheet-totals/ticksheet-totals.component';

@Component({ template: '' })
class FakeComponent {}

@Directive({
  // tslint:disable-next-line:directive-selector
  selector: '[uniqueDrawingName]',
  providers: [
    {
      provide: NG_ASYNC_VALIDATORS,
      useExisting: forwardRef(() => UniqueDrawingNameValidatorStubDirective),
      multi: true
    }
  ]
})
class UniqueDrawingNameValidatorStubDirective {
// tslint:disable-next-line: no-input-rename
  @Input('uniqueDrawingName') originalName;
  validate = (control: AbstractControl) => control.value === 'NON-UNIQUE-NAME' ? of({ uniqueName: true }) : of(null);
}

@Directive({ selector: '[mepBusy]' })
class BusyStubDirective {
  @Input() mepBusy;
  @Input() mepBusySize;
  @Input() mepBusyPosition;
}

describe('TakeoffComponent', () => {
  let component: TakeoffComponent;
  let fixture: ComponentFixture<TakeoffComponent>;

  let MEPCanvasStub: IMEPCanvas;
  let mockDrawings;
  let toolsServiceStub: ToolsService;
  let takeoffFacadeStub: TakeoffFacade;
  let drawingFacadeStub: DrawingsFacade;
  let estimatesFacadeStub: EstimatesFacade;
  let contentDataServiceStub: ContentDataService;
  let ticksheetStub: TicksheetService;
  let picklistsStub: PicklistsFacade;
  let takeoffStateServiceStub: StateService;


  const mockCommand: CanvasCommand = {
    type: TOOL_TYPE.annotation,
    id: 'mockEventId',
    command: COMMAND.drawAnnotation,
    category: TOOL_CATEGORY.annotations,
    name: 'mockCommand'
  };

  const mockCommandRequest: CanvasCommandRequest = {
    command: 'command',
    commandArgs: 'args',
    message: 'mockCommand'
  };

  picklistsStub = <any> {
    isCreatingJobItem$: of(),
    isGettingPricing$: of(),
  }

  toolsServiceStub = <any>{
    buildSimpleCommand: ()=> { },
    buildAddTakeoffCommand: ()=> { },
    getTools: (licenseType, detached) => {
      let tools: Array<CanvasCommand> = [
        // View Tools
        {
          // Select Mode (default)
          id: '0',
          type: TOOL_TYPE.mode,
          command: COMMAND.changeMode,
          category: TOOL_CATEGORY.views,
          name: 'Select',
          tool: { name: 'select' },
          cssIcon: 'fa fa-mouse-pointer',
          svgIcon: null,
          enabled: true,
          default: true,
          active: true,
          allowAnnotations: true,
          hotkey: KEY_BINDING_ACTION.select,
          order: 0
        },
        {
          // Pan Mode
          id: '2',
          type: TOOL_TYPE.mode,
          command: COMMAND.changeMode,
          category: TOOL_CATEGORY.modes,
          name: 'Pan',
          tool: { name: 'pan' },
          cssIcon: 'fas fa-arrows-alt',
          svgIcon: null,
          enabled: true,
          default: false,
          active: false,
          allowAnnotations: false,
          hotkey: KEY_BINDING_ACTION.pan,
          order: 2
        }]
        return tools;
      }

  };

  takeoffFacadeStub = <any>{
    loaded$: of([]),
    allTakeoff$: of([]),
    canvasMetrics$: of([]),
    auditTrail$: of([]),
    loadAll() {},
    deleteTakeoff() {},
    saveTakeoff() {},
    unloadTakeoff() {},
    canvasCommands$: of([mockCommand]),
    activeCommand$: of(mockCommand),
    addCanvasCommand() {},
    changeScale() {},
    clearCanvasCommand() {},
    collapseTicksheetPanel() {},
    runEnded() {},
    runCancelled() {},
    runStarted() {}
  };

  drawingFacadeStub = <any>{
    loaded$: of([]),
    loadAll() {},
    allDrawingScales$: of([]),
    activeDrawingScale$: of({}),
    selectedDrawing$: of({
      id: 'mockDrawingId1',
      name: 'MockSVGDrawing',
      src: '../../assets/testDrawings/Topkapi_Palace_plan.svg',
      scale: {
        id: 'scale1',
        name: "1' = 10 feet",
        screenLength: 1.0,
        scaleType: 'Engineering',
        screenUoM: {
          id: '5786b056abcf3357ba547080',
          name: 'Inches',
          abbreviation: 'In',
          isMetric: false
        },
        drawingLength: 10.0,
        drawingUoM: {
          id: '57868145abcf3357ba547073',
          name: 'Feet',
          abbreviation: 'ft',
          isMetric: false
        },
        order: 200
      }
    }),
    selectedScale$: of({}),
    suggestedScale$: of({}),
    allDrawings$: of(mockDrawings),
    loadAllScales() {},
    editDrawingScale() {}
  };

  estimatesFacadeStub = <any>{
    selectedEstimates$: of({}),
    get currency$() {
      return of(null);
    }
  };

  contentDataServiceStub = <any>{
    searchItemProvided: () => { },
  };

  ticksheetStub = <any> {
    showTakeoffInstructions$(){},
    showScaleInstructions$() {}
  }

  MEPCanvasStub = {
    init: () => true,
    setViewport: () => null,
    setActiveRevisionId: () => null,
    setActiveRevisionName: () => null,
    setDrawingDPI: () => null,
    setDrawingScale: () => null,
    setPosition: () => null,
    changeMode: () => null,
    changeTool: () => null,
    drawTestShape: () => null,
    setBackgroundImage: () => null,
    loadAnnotations: () => null,
    toggleShadows: () => null,
    setPolarMode: () => null,
    hideAnnotations: () => null,
    showAnnotations: () => null,
    cancelRun: () => null,
    clearAnnotations: () => null,
    rotateDrawing: () => null,
    loadDrawing: () => null,
    endRun: () => null,
    setRunValid: () => null
  };

  mockDrawings = [
    {
      id: 'mockDrawingId1',
      name: 'MockSVGDrawing',
      src: '../../assets/testDrawings/Topkapi_Palace_plan.svg',
      scale: {
        id: 'scale1',
        name: "1' = 10 feet",
        screenLength: 1.0,
        scaleType: 'Engineering',
        screenUoM: {
          id: '5786b056abcf3357ba547080',
          name: 'Inches',
          abbreviation: 'In',
          isMetric: false
        },
        drawingLength: 10.0,
        drawingUoM: {
          id: '57868145abcf3357ba547073',
          name: 'Feet',
          abbreviation: 'ft',
          isMetric: false
        },
        order: 200
      }
    },
    {
      id: 'mockDrawingId2',
      name: 'MockJPGDrawing',
      src: '../../assets/testDrawings/MultiDrawing888.jpg',
      scale: {
        id: 'scale2',
        name: "1' = 20 feet",
        screenLength: 1.0,
        scaleType: 'Engineering',
        screenUoM: {
          id: '5786b056abcf3357ba547080',
          name: 'Inches',
          abbreviation: 'In',
          isMetric: false
        },
        drawingLength: 20.0,
        drawingUoM: {
          id: '57868145abcf3357ba547073',
          name: 'Feet',
          abbreviation: 'ft',
          isMetric: false
        },
        order: 201
      }
    }
  ];
  let actions: Observable<any>;

  let store: MockStore<{}>;
  const initialState= {
  };

  const translocoServiceStub: TranslocoService = <any>{
    translate() {},
    config: {
      availableLangs: ['en-GB', 'en-US'],
      defaultLang: 'en-US',
      reRenderOnLangChange: false
    },
    getActiveLang() {},
    langChanges$: of()
  };

  takeoffStateServiceStub = <any>{
    isUkLicense$: of(false)
  };

  beforeEach(async(() => {

    const logsFacade: LogsFacade = <any> {
      get allLogs$() {return;},
      loadUserLogs() {},
      saveLog() {}
    }

    const routes: Routes = [{ path: 'summary', component: FakeComponent }];

    TestBed.configureTestingModule({
      declarations: [
        TakeoffComponent,
        MockComponent(DrawingSelectComponent),
        DrawingListComponent,
        DrawingListItemComponent,
        FileUploadComponent,
        DrawingScaleComponent,
        DrawingRotationComponent,
        BusyStubDirective,
        FakeComponent,
        UniqueDrawingNameValidatorStubDirective,
        MockComponent(TakeoffTicksheetComponent),
        MockComponent(TicksheetTotalsComponent)
      ],
      imports: [
          StoreModule.forRoot({}),
        //  EffectsModule.forRoot([]),
          StoreModule.forFeature('takeoff', takeoffReducer, { initialState: initialTakeoffState }),
        //  StoreModule.forFeature('canvas', canvasReducer, { initialState: initialCanvasState }),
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
        NgSelectModule,
        HttpClientTestingModule,
        CanvasModule,
        RouterTestingModule.withRoutes(routes),
        TranslocoTestingModule
      ],
      providers: [
       // CanvasEffects, provideMockActions(() => actions),
      //  DataPersistence,
        { provide: Store, useFactory: () => ({ select: () => of(), dispatch: () => {}, pipe: () => {} }) },
        // provideMockStore({
        //   initialState
        // }),
        { provide: MEPCanvas, useValue: MEPCanvasStub },
        { provide: PersistConfigService, useValue: {} },
        { provide: TakeoffFacade, useFactory: () => takeoffFacadeStub },
        { provide: DrawingsFacade, useFactory: () => drawingFacadeStub },
        { provide: EstimatesFacade, useFactory: () => estimatesFacadeStub },
        { provide: LogsFacade, useFactory: () => logsFacade},
        { provide: HotkeysService, useFactory: () => ({ add: () => {} }) },
        { provide: ContentDataService, useValue: contentDataServiceStub },
        { provide: TicksheetService, useFactory: () => ticksheetStub},
        { provide: PicklistsFacade, useFactory: () => picklistsStub },
        { provide: ToolsService, useFactory: () => toolsServiceStub },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: StateService, useValue: takeoffStateServiceStub }
      ]
    }).compileComponents();
  // store = TestBed.get(Store);
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffComponent);
    component = fixture.componentInstance;
    component.calculatedScale = 'scaleMock';
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set active command onToolSelected', () => {
    const mockCommand: CanvasCommand = {
      type: TOOL_TYPE.annotation,
      id: 'mockEventId',
      command: COMMAND.drawAnnotation,
      category: TOOL_CATEGORY.annotations,
      name: 'mockCommand'
    };

    spyOn(takeoffFacadeStub, 'addCanvasCommand');

    component.onToolSelected(mockCommand);

    expect(takeoffFacadeStub.addCanvasCommand).toHaveBeenCalled();
  });

  it('should set process command request onContextMenuEvent', () => {
    spyOn(component, 'processCommandRequest');

    component.onContextMenuEvent(mockCommandRequest);
    expect(component.processCommandRequest).toHaveBeenCalled();
  });

  it('should set active command onSelectedObjectEvent', () => {
    spyOn(takeoffFacadeStub, 'addCanvasCommand');
    component.onSelectedObjectEvent({
      id: 'mockEventId',
      name: 'mock',
      command: 'mockCommand'
    });
    expect(takeoffFacadeStub.addCanvasCommand).toHaveBeenCalled();
  });

  it('should react to a data change save event', () => {
    spyOn(takeoffFacadeStub, 'saveTakeoff');

    component.onDataChanged({
      action: 'save',
      data: {
        objects: [
          { id: 1, name: 'object1', rawShape: '{"im":"json"}' , secondaryPayload: '{ }'},
          { id: 2, name: 'object2', rawShape: '{"im":"json"}' , secondaryPayload: '{ }'},
          { id: 3, name: 'object3', rawShape: '{"im":"json"}' , secondaryPayload: '{ }'}
        ],
        groupCount: { countedLength: 1, countedCount: 1},
        options: {runEnded:false}
      },
    });
    expect(takeoffFacadeStub.saveTakeoff).toHaveBeenCalled();
  });


  // removed because data change / delete no longer fires deleteTakeoff on facade. takeoff-ticksheet is handling it
  // it('should react to a data change delete event', () => {
  //   spyOn(takeoffFacadeStub, 'deleteTakeoff');
  //   component.onDataChanged({
  //     action: 'delete',
  //     data: {
  //       objects: [{ id: 1, name: 'object1' }, { id: 2, name: 'object2' }, { id: 3, name: 'object3' }]
  //     }
  //   });
  //   expect(takeoffFacadeStub.deleteTakeoff).toHaveBeenCalled();
  // });

  it('should include the current drawing name as part of the secondary payload when saving the takeoff', () => {
    const facade: TakeoffFacade = TestBed.get(TakeoffFacade);
    const saveSpy = spyOn(facade, 'saveTakeoff');
    component.activeDrawing = { id: 'id', name: 'drawing-a' };

    component.onTicksheetDataEvent({takeoff:{id:'id'}});
    expect(saveSpy.calls.argsFor(0)[0].secondaryPayload.drawingName).toEqual('drawing-a');
  });

  describe('onNotifyUser event handler', () => {
    it('should display context menu when openContextMenuCallBack event is received', () => {
      const event = {
        name: CANVAS_CALLBACK.openContextMenuCallBack,
        data: { contextInfo: { clickPoint: { x: 1, y: 1 } } }
      };
      component.onNotifyUser(event);
      expect(component.displayContext).toBeTruthy();
    });

    it('should hide context menu when closeContextMenuCallBack event is received', () => {
      const event = { name: CANVAS_CALLBACK.closeContextMenuCallBack, data: {} };
      component.onNotifyUser(event);
      expect(component.displayContext).toBeFalsy();
    });

    it('should set selected object when objectsSelectedCallBack event is received', () => {
      const data = { clickPoint: { x: 1, y: 1 }, object: 'myobject' };
      const event = { name: CANVAS_CALLBACK.objectsSelectedCallBack, data: data };
      component.onNotifyUser(event);
      expect(component.selectedObject).toBe(data);
    //  expect(component.displaySelectedObjectBar).toBeTruthy(); HON-1793
    });

    it('should hide selectedObjectBar and clear selectedObject when selectionClearedCallBack event is received', () => {
      const event = { name: CANVAS_CALLBACK.selectionClearedCallBack, data: {} };
      component.onNotifyUser(event);
      expect(component.selectedObject).toBe(null);
      expect(component.displaySelectedObjectBar).toBeFalsy();
    });

    it('should display hover panel and set hoverInfo when displayTooltipCallBack received with display=true', () => {
      const data = {
        tooltipInfo: {
          display: true,
          object: 'myobject',
          coords: { x: 1, y: 1 }
        }
      };
      const event = { name: CANVAS_CALLBACK.displayTooltipCallBack, data: data };
      component.onNotifyUser(event);
      expect(component.hoverInfo).toBe(data.tooltipInfo.object);
      expect(component.displayHoverPanel).toBeTruthy();
    });

    it('should hide hover panel and clear hoverInfo when displayTooltipCallBack received with display=false', () => {
      const data = { tooltipInfo: { display: false } };
      const event = { name: CANVAS_CALLBACK.displayTooltipCallBack, data: data };
      component.onNotifyUser(event);
      expect(component.hoverInfo).toBe(null);
      expect(component.displayHoverPanel).toBeFalsy();
    });

    it('should handle notifyUser toolChangedCallBack', () => {
      spyOn(component, 'handleToolChanged');
      const event = { name: CANVAS_CALLBACK.toolChangedCallBack, data: {} };
      component.onNotifyUser(event);
      expect(component.handleToolChanged).toHaveBeenCalled();
    });

    it('should handle notifyUser continueRunCallBack', () => {
      spyOn(component, 'handleContinueRun');
      const event = { name: CANVAS_CALLBACK.continueRunCallBack, data: {} };
      component.onNotifyUser(event);
      expect(component.handleContinueRun).toHaveBeenCalled();
    });

    it('should handle notifyUser runContinuedSuccessfullyCallBack', () => {
      spyOn(component, 'handleRunContinuedSuccessfully');
      const event = { name: CANVAS_CALLBACK.runContinuedSuccessfullyCallBack, data: {} };
      component.onNotifyUser(event);
      expect(component.handleRunContinuedSuccessfully).toHaveBeenCalled();
    });


    it('should handle notifyUser linkedViewInitialPointPlaced', () => {
      spyOn(component, 'handleLinkedViewInitial');
      const event = { name: CANVAS_CALLBACK.linkedViewInitialPointPlaced, data: {} };
      component.onNotifyUser(event);
      expect(component.handleLinkedViewInitial).toHaveBeenCalled();
    });

    it('should handle notifyUser linkedViewSecondaryPointPlaced', () => {
      spyOn(component, 'handleLinkedViewSecondary');
      const event = { name: CANVAS_CALLBACK.linkedViewSecondaryPointPlaced, data: {} };
      component.onNotifyUser(event);
      expect(component.handleLinkedViewSecondary).toHaveBeenCalled();
    });


    //refactor out notify from takeoff, change to call logger service
    // it('should handle notifyUser notifyActionPreventedCallBack', () => {
    //   notify = TestBed.get(notify);
    //   spyOn(toolsService, 'buildSimpleCommand').and.returnValue(mockChangeScaleCommand);
    //   const event = { name: CANVAS_CALLBACK.notifyActionPreventedCallBack, data: {} };
    //   component.onNotifyUser(event);
    //   expect(component.handleLinkedViewSecondary).toHaveBeenCalled();
    // });


    it('should handle notifyUser cancelRunCallBack', () => {
      spyOn(component, 'clearActiveCommand');
      spyOn(component, 'clearNotificationMessage');
      component.activeCommandId = 'activeCommandId';
      const event = { name: CANVAS_CALLBACK.cancelRunCallBack, data: {groupId:'id'} };
      component.onNotifyUser(event);
      expect(component.clearActiveCommand).toHaveBeenCalled();
      expect(component.clearNotificationMessage).toHaveBeenCalled();
    });

    it('should handle notifyUser presentCalibratedScaleCallBack', () => {
      spyOn(component, 'clearActiveCommand');
      component.activeCommandId = 'activeCommandId';
      const event = { name: CANVAS_CALLBACK.presentCalibratedScaleCallBack, data: {calculatedScale: {name:'calcScale'}} };
      component.onNotifyUser(event);
      expect(component.clearActiveCommand).toHaveBeenCalled();
      expect(component.calculatedScale.name).toBe('calcScale');
    });

    it('should handle notifyUser calibrationCompleteCallBack', () => {
      spyOn(component, 'clearActiveCommand');
      component.activeCommandId = 'activeCommandId';
      const event = { name: CANVAS_CALLBACK.calibrationCompleteCallBack, data: {calculatedScale: {name:'calcScale'}} };
      component.onNotifyUser(event);
      expect(component.clearActiveCommand).toHaveBeenCalled();
    });

    it('should handle notifyUser startLoadScreenCallBack', () => {
      const event = { name: CANVAS_CALLBACK.startLoadScreenCallBack, data: {} };
      component.onNotifyUser(event);
      expect(component.loading).toBeTruthy();
    });

    it('should handle notifyUser completeLoadScreenCallBack', () => {
      const event = { name: CANVAS_CALLBACK.completeLoadScreenCallBack, data: {} };
      component.onNotifyUser(event);
      expect(component.loading).toBeFalsy();
    });

    it('should display a loading spinner if ticksheet outputs a true loading event', ()=>{
      component.onTicksheetLoadingEvent(true);
      expect(component.loading).toBeTruthy();
    });

    it('should hide the loading spinner if ticksheet outputs a false loading event', ()=>{
      component.onTicksheetLoadingEvent(false);
      expect(component.loading).toBeFalsy();
    });

    it('should reset takeoff data on a drawing selected event', ()=>{
     component.onDrawingSelected({id:'mockdrawing'});
     expect(component.activeAnnotations).toBeNull();
     expect(component.activeAuditTrail).toBeNull();
     expect(component.activeDrawing.id).toBe('mockdrawing');
    })

    it('should handle scale change events', ()=>{
      component.onScaleChangedEvent(false);
      expect(component.editActiveScale).toBeFalsy();
      expect(component.scaleChangedReload).toBeTruthy();
    });

    it('should handle calibrate scale events', () => {


      const mockChangeScaleCommand: CanvasCommand = {
        type: TOOL_TYPE.simple,
        command: COMMAND.setDrawingScale,
        commandArgs: null,
        category: TOOL_CATEGORY.commands,
        name: 'setDrawingScale',
        cssIcon: 'far fa-meh'
      };
      toolsServiceStub = TestBed.get(ToolsService);
      spyOn(toolsServiceStub, 'buildSimpleCommand').and.returnValue(mockChangeScaleCommand);
      spyOn(component, 'setActiveCommand');

      component.onCalibrateScaleEvent(null);
     expect(toolsServiceStub.buildSimpleCommand).toHaveBeenCalled();
     expect(component.setActiveCommand).toHaveBeenCalled();
    });

    it('should handle on Calibrate Known Length Changed Event', () => {


      const mockChangeScaleCommand: CanvasCommand = {
        type: TOOL_TYPE.simple,
        command: COMMAND.setDrawingScale,
        commandArgs: null,
        category: TOOL_CATEGORY.commands,
        name: 'setDrawingScale',
        cssIcon: 'far fa-meh'
      };
      toolsServiceStub = TestBed.get(ToolsService);
      spyOn(toolsServiceStub, 'buildSimpleCommand').and.returnValue(mockChangeScaleCommand);
      spyOn(component, 'setActiveCommand');

      component.onCalibrateKnownLengthChangedEvent(null);
     expect(toolsServiceStub.buildSimpleCommand).toHaveBeenCalled();
     expect(component.setActiveCommand).toHaveBeenCalled();
    });

    it('should handle on Ticksheet Canvas Event', () => {

      spyOn(component, 'processCommandRequest');

      component.onTicksheetCanvasEvent(mockCommandRequest);

     expect(component.processCommandRequest).toHaveBeenCalled();
    });

    it('should handle on Hover Panel Event', () => {

      spyOn(component, 'selectDrawingById');

      component.onHoverPanelEvent('id');

     expect(component.selectDrawingById).toHaveBeenCalled();
    });

    it('should handle on RotationChangedEvent', () => {

      component.activeDrawing = {rotation:180}

      component.onRotationChangedEvent(null);

     expect(component.currentRotation).toBe(180);
    });

    it('should hide the ticksheet panel on collapsePanel', ()=>{
      component.collapsePanel();
      expect(component.collapseVisible).toBeFalsy();
    })

  });

  describe('getCurrencySymbol', () => {
    it('should get USD currency from EstimatesFacade and call getCurrencySymbol', () => {
      const estimateFacade: EstimatesFacade = TestBed.get(EstimatesFacade);
      const expectedCurrency = Currency.USD;
      const expectedCurrencySymbol = '$';
      const getCurrentSymbolSpy = jasmine.createSpy('getCurrencySymbol').and.returnValue(expectedCurrencySymbol);

      spyOnProperty(estimateFacade, 'currency$').and.returnValue(of(expectedCurrency));
      spyOnProperty(helper, 'getCurrencySymbol').and.returnValue(getCurrentSymbolSpy);

      fixture = TestBed.createComponent(TakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.currency$).toBeDefined;

      const emits = [];
      component.currency$.subscribe(data => {
        emits.push(data);
      });

      expect(emits.length).toBe(1);
      expect(expectedCurrency).toEqual(emits[0]);

      expect(component.currencySymbol$).toBeDefined;
      const emitsSymbol = [];
      component.currencySymbol$.subscribe(data => {
        emitsSymbol.push(data);
      });

      expect(emitsSymbol.length).toBe(1);
      expect(expectedCurrencySymbol).toEqual(emitsSymbol[0]);
      expect(helper.getCurrencySymbol).toHaveBeenCalled();
    });

    it('should get GBP currency from EstimatesFacade and call getCurrencySymbol', () => {
      const estimateFacade: EstimatesFacade = TestBed.get(EstimatesFacade);
      const expectedCurrency = Currency.GBP;
      const expectedCurrencySymbol = '£';
      const getCurrentSymbolSpy = jasmine.createSpy('getCurrencySymbol').and.returnValue(expectedCurrencySymbol);

      spyOnProperty(estimateFacade, 'currency$').and.returnValue(of(expectedCurrency));
      spyOnProperty(helper, 'getCurrencySymbol').and.returnValue(getCurrentSymbolSpy);

      fixture = TestBed.createComponent(TakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.currency$).toBeDefined;

      const emits = [];
      component.currency$.subscribe(data => {
        emits.push(data);
      });

      expect(emits.length).toBe(1);
      expect(expectedCurrency).toEqual(emits[0]);

      expect(component.currencySymbol$).toBeDefined;
      const emitsSymbol = [];
      component.currencySymbol$.subscribe(data => {
        emitsSymbol.push(data);
      });

      expect(emitsSymbol.length).toBe(1);
      expect(expectedCurrencySymbol).toEqual(emitsSymbol[0]);
      expect(helper.getCurrencySymbol).toHaveBeenCalled();
    });

    it('should translate drawing notification message', () => {
      const translocoService: TranslocoService = TestBed.get(TranslocoService);
      const translationSpy = spyOn(translocoService, 'translate');

      component.onCalibrateScaleEvent(<any>{});

      expect(translationSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('onEditingTicksheet', () => {
    it('should change value of isEditingTicksheet', () => {
      component.isEditingTicksheet = true;
      component.onEditingTicksheet(false);
      expect(component.isEditingTicksheet).toBeFalsy();

      component.onEditingTicksheet(true);
      expect(component.isEditingTicksheet).toBeTruthy();
    });
  });
});

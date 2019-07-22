import { PersistConfigService, TakeoffDataModel, EstimatesFacade } from '@hcworkspace/persist';
import { MockComponent } from 'ng-mocks';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { TakeoffComponent } from './takeoff.component';
import { ToolbarComponent } from '../../components/toolbar/toolbar.component';

import { CanvasComponent } from '../../components/canvas/canvas.component';
import { ContextMenuComponent } from '../../components/context-menu/context-menu.component';
import { EditObjectComponent } from '../../components/edit-object/edit-object.component';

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
import { MEPCanvasProvider, IMEPCanvas, MEPCanvas } from '../../interfaces/IMEPCanvas';
import { SelectedObjectBarComponent } from '../../components/selected-object-bar/selected-object-bar.component';
import { AutoCountComponent } from '../../components/auto-count/auto-count.component';
import { EditStyleComponent } from '../../components/edit-object/edit-style/edit-style.component';
import { EditTakeoffComponent } from '../../components/edit-object/edit-takeoff/edit-takeoff.component';
import { EditTextComponent } from '../../components/edit-object/edit-text/edit-text.component';
import { FormsModule, NG_ASYNC_VALIDATORS, AbstractControl } from '@angular/forms';
import { HoverPanelComponent } from '../../components/hover-panel/hover-panel.component';

import { FilterTakeoffComponent } from '../../components/filter-takeoff/filter-takeoff.component';

import { HttpClientModule } from '@angular/common/http';
import { NotificationPanelComponent } from '../../components/notification-panel/notification-panel.component';
import {
  ToolsService,
  CanvasCommand,
  TOOL_TYPE,
  COMMAND,
  TOOL_CATEGORY,
  CANVAS_CALLBACK,
  TakeoffFacade
} from '@hcworkspace/persist';
import { StoreModule, Store } from '@ngrx/store';
import { takeoffReducer, initialTakeoffState } from '@hcworkspace/persist';
import { TakeoffTicksheetComponent, TicksheetTotalsComponent } from '@hcworkspace/ticksheet';
import { of } from 'rxjs';
import { DrawingScaleComponent, DrawingsFacade, DrawingsModule, DrawingListComponent, FileUploadComponent } from '@hcworkspace/drawings';
import { DrawingSelectComponent } from '@hcworkspace/drawings';
import { RouterTestingModule } from '@angular/router/testing';
import { takeoffRoutes } from '../../takeoff.module';
import { AppRoutingModule } from 'apps/hcui/src/app/app-routing.module';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { Routes, Router } from '@angular/router';
import { DrawingRotationComponent } from 'libs/drawings/src/lib/components/drawing-rotation/drawing-rotation.component';
import { HotkeysService } from 'angular2-hotkeys';
import { Component, Directive, Input, forwardRef } from '@angular/core';
import { NgSelectModule } from '@ng-select/ng-select';
import { DrawingListItemComponent } from 'libs/drawings/src/lib/components/drawing-list-item/drawing-list-item.component';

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
}

describe('TakeoffComponent', () => {
  let component: TakeoffComponent;
  let fixture: ComponentFixture<TakeoffComponent>;

  let MEPCanvasStub: IMEPCanvas;
  let mockDrawings;
  let toolsService: ToolsService;
  let takeoffFacadeStub: TakeoffFacade;
  let drawingFacadeStub: DrawingsFacade;
  let estimatesFacadeStub: EstimatesFacade;

  const mockCommand: CanvasCommand = {
    type: TOOL_TYPE.annotation,
    id: 'mockEventId',
    command: COMMAND.drawAnnotation,
    category: TOOL_CATEGORY.annotations,
    name: 'mockCommand'
  };

  takeoffFacadeStub = <any>{
    loaded$: of([]),
    allTakeoff$: of([]),
    loadAll(id: any) {},
    deleteTakeoff(id: any, ids: any) {},
    saveTakeoff(id: any, model: TakeoffDataModel) {},
    unloadTakeoff() {},
    canvasCommands$: of([mockCommand]),
    activeCommand$: of(mockCommand),
    addCanvasCommand(command: any) {},
    changeScale(scale: any) {},
    clearCanvasCommand() {},
    collapseTicksheetPanel() {}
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
    editDrawingScale(drawingId: string, newScale: any, oldScale: any) {}
  };

  estimatesFacadeStub = <any>{
    selectedEstimates$: of({})
  };

  MEPCanvasStub = {
    init: (options: any) => true,
    setViewport: (viewport: any) => null,
    setActiveRevisionId: (id: string) => null,
    setActiveRevisionName: (name: string) => null,
    setDrawingDPI: (dpi: number) => null,
    setDrawingScale: (scale: any) => null,
    setPosition: (position: any) => null,
    changeMode: (mode: any) => null,
    changeTool: (mode: any) => null,
    drawTestShape: (testShapes: any, backgroundUrl: string) => null,
    setBackgroundImage: (imageUrl: string) => null,
    loadAnnotations: (annotations: any, notify: boolean, defaultSelectedId: string) => null,
    toggleShadows: (state: boolean) => null,
    setPolarMode: (state: boolean) => null,
    hideAnnotations: () => null,
    showAnnotations: () => null,
    cancelRun: (externalRequest: boolean) => null,
    clearAnnotations: () => null,
    rotateDrawing: (rotation: any) => null,
    loadDrawing: (drawing: any) => null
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

  beforeEach(async(() => {
    const routes: Routes = [{ path: 'summary', component: FakeComponent }];

    TestBed.configureTestingModule({
      declarations: [
        TakeoffComponent,
        ToolbarComponent,
        DrawingSelectComponent,
        DrawingListComponent,
        DrawingListItemComponent,
        CanvasComponent,
        ContextMenuComponent,
        EditObjectComponent,
        SelectedObjectBarComponent,
        EditObjectComponent,
        AutoCountComponent,
        EditStyleComponent,
        EditTakeoffComponent,
        EditTextComponent,
        FileUploadComponent,
        HoverPanelComponent,
        DrawingScaleComponent,
        DrawingRotationComponent,
        FilterTakeoffComponent,
        NotificationPanelComponent,
        BusyStubDirective,
        FakeComponent,
        UniqueDrawingNameValidatorStubDirective,
        MockComponent(TakeoffTicksheetComponent),
        MockComponent(TicksheetTotalsComponent)
      ],
      imports: [
        StoreModule.forRoot({}),
        StoreModule.forFeature('takeoff', takeoffReducer, { initialState: initialTakeoffState }),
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
        RouterTestingModule.withRoutes(routes)
      ],
      providers: [
        { provide: Store, useFactory: () => ({ select: () => of(), dispatch: () => {}, pipe: () => {} }) },
        { provide: MEPCanvas, useValue: MEPCanvasStub },
        { provide: PersistConfigService, useValue: {} },
        { provide: TakeoffFacade, useFactory: () => takeoffFacadeStub },
        { provide: DrawingsFacade, useFactory: () => drawingFacadeStub },
        { provide: EstimatesFacade, useFactory: () => estimatesFacadeStub },
        // { provide: Router, useValue: {} },
      //  { provide: Router, useValue: routes },
        { provide: HotkeysService, useFactory: () => ({ add: () => {} }) }
      ]
    }).compileComponents();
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

  it('should set active command onContextMenuEvent', () => {
    spyOn(takeoffFacadeStub, 'addCanvasCommand');

    component.onContextMenuEvent({
      id: 'mockEventId',
      name: 'mockEvent',
      command: mockCommand
    });
    expect(takeoffFacadeStub.addCanvasCommand).toHaveBeenCalled();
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
          { id: 1, name: 'object1', rawShape: '{"im":"json"}' },
          { id: 2, name: 'object2', rawShape: '{"im":"json"}' },
          { id: 3, name: 'object3', rawShape: '{"im":"json"}' }
        ]
      }
    });
    expect(takeoffFacadeStub.saveTakeoff).toHaveBeenCalled();
  });

  it('should react to a data change delete event', () => {
    spyOn(takeoffFacadeStub, 'deleteTakeoff');
    component.onDataChanged({
      action: 'delete',
      data: {
        objects: [{ id: 1, name: 'object1' }, { id: 2, name: 'object2' }, { id: 3, name: 'object3' }]
      }
    });
    expect(takeoffFacadeStub.deleteTakeoff).toHaveBeenCalled();
  });

  it('should include the current drawing name as part of the secondary payload when saving the takeoff', () => {
    const facade: TakeoffFacade = TestBed.get(TakeoffFacade);
    const saveSpy = spyOn(facade, 'saveTakeoff');
    component.activeDrawing = { id: 'id', name: 'drawing-a' };

    component.onTicksheetDataEvent({});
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

    it('should display selectedObjectBar and set selected object when objectsSelectedCallBack event is received', () => {
      const data = { clickPoint: { x: 1, y: 1 }, object: 'myobject' };
      const event = { name: CANVAS_CALLBACK.objectsSelectedCallBack, data: data };
      component.onNotifyUser(event);
      expect(component.selectedObject).toBe(data);
      expect(component.displaySelectedObjectBar).toBeTruthy();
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
      const event = { name: CANVAS_CALLBACK.cancelRunCallBack, data: {} };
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
      toolsService = TestBed.get(ToolsService);
      spyOn(toolsService, 'buildSimpleCommand').and.returnValue(mockChangeScaleCommand);
      spyOn(component, 'setActiveCommand');

      component.onCalibrateScaleEvent(null);
     expect(toolsService.buildSimpleCommand).toHaveBeenCalled();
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
      toolsService = TestBed.get(ToolsService);
      spyOn(toolsService, 'buildSimpleCommand').and.returnValue(mockChangeScaleCommand);
      spyOn(component, 'setActiveCommand');

      component.onCalibrateKnownLengthChangedEvent(null);
     expect(toolsService.buildSimpleCommand).toHaveBeenCalled();
     expect(component.setActiveCommand).toHaveBeenCalled();
    });

    it('should handle on Ticksheet Event', () => {

      spyOn(component, 'setActiveCommand');

      component.onTicksheetEvent({command:null});

     expect(component.setActiveCommand).toHaveBeenCalled();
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
});

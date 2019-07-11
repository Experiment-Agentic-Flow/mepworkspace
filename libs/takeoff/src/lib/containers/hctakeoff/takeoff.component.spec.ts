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
  DxTreeViewModule
} from 'devextreme-angular';
import {
  MEPCanvasProvider,
  IMEPCanvas,
  MEPCanvas
} from '../../interfaces/IMEPCanvas';
import { SelectedObjectBarComponent } from '../../components/selected-object-bar/selected-object-bar.component';
import { AutoCountComponent } from '../../components/auto-count/auto-count.component';
import { EditStyleComponent } from '../../components/edit-object/edit-style/edit-style.component';
import { EditTakeoffComponent } from '../../components/edit-object/edit-takeoff/edit-takeoff.component';
import { EditTextComponent } from '../../components/edit-object/edit-text/edit-text.component';
import { FormsModule } from '@angular/forms';
import { HoverPanelComponent } from '../../components/hover-panel/hover-panel.component';

import { FilterTakeoffComponent } from '../../components/filter-takeoff/filter-takeoff.component';

import { HttpClientModule } from '@angular/common/http';
import { NotificationPanelComponent } from '../../components/notification-panel/notification-panel.component';
import { ToolsService, CanvasCommand, TOOL_TYPE, COMMAND, TOOL_CATEGORY, CANVAS_CALLBACK, TakeoffFacade } from '@hcworkspace/persist';
import { StoreModule, Store } from '@ngrx/store';
import { takeoffReducer, initialTakeoffState } from '@hcworkspace/persist';
import { TakeoffTicksheetComponent, TicksheetTotalsComponent } from '@hcworkspace/ticksheet';
import { of } from 'rxjs';
import { DrawingScaleComponent, DrawingsFacade } from '@hcworkspace/drawings';
import { DrawingSelectComponent} from '@hcworkspace/drawings';
import { RouterTestingModule } from '@angular/router/testing';
import { takeoffRoutes } from '../../takeoff.module';
import { AppRoutingModule } from 'apps/hcui/src/app/app-routing.module';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { Routes, Router } from '@angular/router';
import { DrawingRotationComponent } from 'libs/drawings/src/lib/components/drawing-rotation/drawing-rotation.component';
import { HotkeysService } from 'angular2-hotkeys';
import { Component } from '@angular/core';


@Component({ template: '' })
class FakeComponent {}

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

  takeoffFacadeStub = <any> {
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
    clearCanvasCommand() {}
  }

  drawingFacadeStub = <any> {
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
  }

  estimatesFacadeStub = <any> {
    selectedEstimates$: of({})
  }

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
    loadAnnotations: (
      annotations: any,
      notify: boolean,
      defaultSelectedId: string
    ) => null,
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

  beforeEach(() => {


    beforeEach(async(() => {
      const routes: Routes = [
        { path: 'summary', component: FakeComponent },

      ];


    TestBed.configureTestingModule({
      declarations: [
        TakeoffComponent,
        ToolbarComponent,
        DrawingSelectComponent,
        CanvasComponent,
        ContextMenuComponent,
        EditObjectComponent,
        SelectedObjectBarComponent,
        EditObjectComponent,
        AutoCountComponent,
        EditStyleComponent,
        EditTakeoffComponent,
        EditTextComponent,
        HoverPanelComponent,
        DrawingScaleComponent,
        DrawingRotationComponent,
        FilterTakeoffComponent,
        NotificationPanelComponent,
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
        DxTextBoxModule,
        DxTooltipModule,
        DxDropDownBoxModule,
        DxTreeViewModule,
        HttpClientTestingModule,
        RouterTestingModule.withRoutes(routes)
      ],
      providers: [
        { provide: Store, useFactory: () => ({ select: () => of(), dispatch: () => {}, pipe: () => {} }) },
        { provide: MEPCanvas, useValue: MEPCanvasStub },
        { provide: PersistConfigService, useValue: {}},
        { provide: TakeoffFacade, useFactory: () => takeoffFacadeStub},
        { provide: DrawingsFacade, useFactory: () => drawingFacadeStub},
        { provide: EstimatesFacade, useFactory: () => estimatesFacadeStub},
       // { provide: Router, useValue: {} },
       { provide: Router, useClass: routes },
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

    component.onDataChanged({ action: 'save',
    data: {
      objects: [
        { id: 1, name: 'object1', rawShape: '{"im":"json"}' },
        { id: 2, name: 'object2', rawShape: '{"im":"json"}' },
        { id: 3, name: 'object3', rawShape: '{"im":"json"}' }
      ]
    } });
    expect(takeoffFacadeStub.saveTakeoff).toHaveBeenCalled();
  });

  it('should react to a data change delete event', () => {
    spyOn(takeoffFacadeStub, 'deleteTakeoff');
    component.onDataChanged({
      action: 'delete',
      data: {
        objects: [
          { id: 1, name: 'object1' },
          { id: 2, name: 'object2' },
          { id: 3, name: 'object3' }
        ]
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

    it('should set active drawing scale and create a change scale canvas command', () => {
      component.activeDrawing = mockDrawings[0];

      const newScale = {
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
      };
      const mockChangeScaleCommand: CanvasCommand = {
        type: TOOL_TYPE.simple,
        command: COMMAND.setDrawingScale,
        commandArgs: newScale,
        category: TOOL_CATEGORY.commands,
        name: 'setDrawingScale',
        cssIcon: 'far fa-meh'
      };
      toolsService = TestBed.get(ToolsService);
      spyOn(toolsService, 'buildSimpleCommand').and.returnValue(
        mockChangeScaleCommand
      );

     // component.onScaleChangedEvent(newScale);
    //  expect(toolsService.buildSimpleCommand).toHaveBeenCalled();
      // expect(component.activeDrawing.scale).toBe(newScale);
      // expect(component.activeCommand).toBe(mockChangeScaleCommand);
    });
  });
});
});

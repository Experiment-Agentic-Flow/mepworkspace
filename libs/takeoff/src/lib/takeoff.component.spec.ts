import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { TakeoffComponent } from './takeoff.component';
import { ToolbarComponent } from './components/toolbar/toolbar.component';
import { DrawingListComponent } from './components/drawing-list/drawing-list.component';
import { CanvasComponent } from './components/canvas/canvas.component';
import { ContextMenuComponent } from './components/context-menu/context-menu.component';
import { EditObjectComponent } from './components/edit-object/edit-object.component';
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
} from './interfaces/IMEPCanvas';
import { SelectedObjectBarComponent } from './components/selected-object-bar/selected-object-bar.component';
import { AutoCountComponent } from './components/auto-count/auto-count.component';
import { EditStyleComponent } from './components/edit-object/edit-style/edit-style.component';
import { EditTakeoffComponent } from './components/edit-object/edit-takeoff/edit-takeoff.component';
import { EditTextComponent } from './components/edit-object/edit-text/edit-text.component';
import { FormsModule } from '@angular/forms';
import { HoverPanelComponent } from './components/hover-panel/hover-panel.component';
import { DrawingScaleComponent } from './components/drawing-scale/drawing-scale.component';
import { FilterTakeoffComponent } from './components/filter-takeoff/filter-takeoff.component';
import {
  CANVAS_CALLBACK,
  CanvasCommand,
  TOOL_TYPE,
  COMMAND,
  TOOL_CATEGORY
} from '../../../persist/src/lib/takeoff/models/canvasCommand';
import { ToolsService } from '../../../persist/src/lib/takeoff/services/tools.service';
import { TakeoffConfigService } from './config/takeoff-config.service';
import { HttpClientModule } from '@angular/common/http';
import { TicksheetModule } from '@hcworkspace/ticksheet';
import { NotificationPanelComponent } from './components/notification-panel/notification-panel.component';


describe('TakeoffComponent', () => {
  let component: TakeoffComponent;
  let fixture: ComponentFixture<TakeoffComponent>;

  let MEPCanvasStub: IMEPCanvas;
  let mockDrawings;
  let toolsService: ToolsService;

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
    cancelRun: (externalRequest: boolean) => null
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
    TestBed.configureTestingModule({
      declarations: [
        TakeoffComponent,
        ToolbarComponent,
        DrawingListComponent,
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
        FilterTakeoffComponent,
        NotificationPanelComponent

      ],
      imports: [
        DxDataGridModule,
        DxColorBoxModule,
        FormsModule,
        DxSelectBoxModule,
        DxTextBoxModule,
        DxTooltipModule,
        DxDropDownBoxModule,
        DxTreeViewModule,
        HttpClientModule,
        TicksheetModule
      ],
      providers: [
        { provide: MEPCanvas, useValue: MEPCanvasStub },
        { provide: TakeoffConfigService, useValue: {} }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffComponent);
    component = fixture.componentInstance;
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
      category: TOOL_CATEGORY.annotations
    };
    component.onToolSelected(mockCommand);
    expect(component.activeToolId).toBe('mockEventId');
    expect(component.activeCommand.command).toBe(COMMAND.drawAnnotation);
  });

  it('should set active command onContextMenuEvent', () => {
    component.onContextMenuEvent({
      id: 'mockEventId',
      name: 'mockEvent',
      command: 'mockCommand'
    });
    expect(component.activeCommand.command).toBe('mockCommand');
  });

  it('should set active command onSelectedObjectEvent', () => {
    component.onSelectedObjectEvent({
      id: 'mockEventId',
      command: 'mockCommand'
    });
    expect(component.activeCommand.command).toBe('mockCommand');
  });

  //replace with service mock call ./components/toolbarons when services are wired up
  it('should react to a data change save event', () => {
    component.onDataChanged({ action: 'save' });
    expect(component.saved).toBe('Object saved.');
  });

  it('should react to a data change delete event', () => {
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
    expect(component.saved).toBe('Object deleted.');
  });

  it('should call drawingSelected if selectDrawingByID is called with a valid id', () => {
    spyOn(component, 'onDrawingSelected');
    component.selectDrawingById('mockDrawingId1');
    expect(component.onDrawingSelected).toHaveBeenCalled();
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

    it('should set activeToolId when toolChangedCallBack event is received', () => {
      const event = {
        name: CANVAS_CALLBACK.toolChangedCallBack,
        data: { activeToolId: 'activeToolId' }
      };
      component.onNotifyUser(event);
      expect(component.activeToolId).toBe('activeToolId');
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

      component.onScaleChangedEvent(newScale);
      expect(component.activeDrawing.scale).toBe(newScale);
      expect(component.activeCommand).toBe(mockChangeScaleCommand);
    });
  });
});

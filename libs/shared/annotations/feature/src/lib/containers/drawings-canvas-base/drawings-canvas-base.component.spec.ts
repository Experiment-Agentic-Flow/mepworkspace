import { Component, Directive, EventEmitter, Input, Output } from '@angular/core';
import { ComponentFixture, fakeAsync, flush, TestBed, tick } from '@angular/core/testing';
import { By} from '@angular/platform-browser';
import { DxPopupTestDoubleComponent} from '@hcworkspace/devextreme-test-doubles';
import {Annotation, AnnotationsFacade} from '@hcworkspace/shared/annotations/data-access';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { Store } from '@ngrx/store';
import { MockComponent, MockService} from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { DrawingListModel } from '@hcworkspace/shared/drawings/feature';
import { DrawingsCanvasBaseComponent } from './drawings-canvas-base.component';
import { Drawing, DrawingsFacade, Scale } from '@hcworkspace/shared/drawings/data-access';
import {
  CANVAS_CALLBACK, CANVAS_CALLBACK_TYPE,
  CanvasCommand,
  COMMAND,
  KEY_BINDING_ACTION,
  TOOL_CATEGORY,
  TOOL_TYPE
} from '@hcworkspace/data-models/estimate-models';
import {AnnotationObjectInfo, ToolsService} from '@hcworkspace/canvas';
import { CreateWorkspacePopupComponent } from '../../components/create-workspace-popup/create-workspace-popup.component';

describe('DrawingsCanvasBaseComponent', () => {
  let component: DrawingsCanvasBaseComponent;
  let fixture: ComponentFixture<DrawingsCanvasBaseComponent>;
  let stateServiceStub: StateService;
  let annotationsFacadeStub: AnnotationsFacade;

  @Directive({ selector: '[dxTemplate]'})
  class DxTemplateStubDirective {
    @Input() dxTemplateOf: any;
  }

  @Component({ selector: 'mep-drawing-tab', template: '' })
  class MockDrawingTabComponent {
    @Input() drawings: any[];
    @Input() allScales: any[] = [];
    @Input() selectedDrawing: any;
    @Input() uploadHeaders: any;
    @Input() uploadUrl: any;
    @Input() drawingsAndConversions: [];
    @Input() isDisabled;
    @Output() fileUploadComplete: EventEmitter<any> = new EventEmitter<any>();
    @Output() fileUploadError: EventEmitter<any> = new EventEmitter<any>();
  }

  @Component({ selector: 'mep-canvas-toolbar', template: '' })
  class MockCanvasToolbarComponent {
    @Input() tools: any[];
    @Input() activeDrawing: any[] = [];
    @Input() availableScales: any;
    @Input() selectedScale: any;
    @Input() canRotate: any;
    @Input() disabled;
    @Input() isScaleSelectorDisabled;
    @Input() scaleDropDownPlaceholderText;
    @Input() calibrateDrawingButtonText;
    @Output() toolSelected: EventEmitter<any> = new EventEmitter<any>();
    @Output() scaleChanged: EventEmitter<any> = new EventEmitter<any>();
    @Output() calibrateClickedEvent: EventEmitter<any> = new EventEmitter<any>();
    @Output() rotationChangedEvent: EventEmitter<any>= new EventEmitter<any>();
    public openScaleSelector(){};
  }
  let annotationObjectInfo: AnnotationObjectInfo;

  @Component({ selector: 'mep-canvas', template:''})
  class MockMepCanvasComponent{
     @Input() activeDrawing: any;
     @Input() isListExpanded: any;
     @Input() userSettings: any;
     @Input() canvasCommand: any;
     @Input() runValid: any;
     @Input() activeAnnotations: any;
     @Input() rotationChange: any;
     @Input() notifyOnDelete: any;
     @Input() isCanvasRefreshEnabled: any;
     @Output() notificationEvent: EventEmitter<any> = new EventEmitter<any>();
     @Output() dataChangedEvent: EventEmitter<any> = new EventEmitter<any>();
     @Output() toggleCanvasRefresh: EventEmitter<any> = new EventEmitter<any>();
  }

  beforeEach(async() => {
    annotationObjectInfo = MockService(AnnotationObjectInfo);

    const toolsServiceStub = <any>{
      buildSimpleCommand: () => { },
      buildAddTakeoffCommand: () => { },
      buildDeleteTakeoffCommand: () => { },
      getCanvasTools: () => {
        const tools: Array<CanvasCommand> = [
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
            order: 0,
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
            order: 2,
          },
        ];
        return tools;
      },
    };
    stateServiceStub = <any>{
      accessToken$: of(),
      //activeCommand$: of(),
      selectedEstimateId$: of(),
      activeDrawingScale$: of(),
      currentDrawingScale$: of(),
      userId$: of(),
      lcFeatures$: of(),
      allDrawings$: of([
        {
          id: 'mockDrawingId1',
          name: 'MockSVGDrawing',
          order: 1,
          isDigitalDrawing: true,
        },
        {
          id: 'mockDrawingId3',
          name: 'MockSVGDrawing3',
          order: 3,
          isDigitalDrawing: true,
        },
        {
          id: 'mockDrawingId2',
          name: 'MockSVGDrawing2',
          order: 2,
          isDigitalDrawing: true,
        },
        {
          id: 'mockDrawingId4',
          name: 'MockSVGDrawing4',
          order: 3,
          isDigitalDrawing: true,
        },
      ]),
      allScales$: of([]),
      selectedDrawing$: of({
        id: 'mockDrawingId1',
        name: 'MockSVGDrawing',
        scale: {
          id: 'scale1',
          name: "1' = 10 feet",
          screenLength: 1.0,
          scaleType: 'Engineering',
          screenUoM: {
            id: '5786b056abcf3357ba547080',
            name: 'Inches',
            abbreviation: 'In',
            isMetric: false,
          },
          drawingLength: 10.0,
          drawingUoM: {
            id: '57868145abcf3357ba547073',
            name: 'Feet',
            abbreviation: 'ft',
            isMetric: false,
          },
          order: 200,
        },
      }),
      convertingDrawings$: of([
        {
          id: 'conversionDrawingAbc123',
          name: 'Mock Conversion Drawing',
          isConverting: true,
          isDigitalDrawing: true,
        },
      ]),
      drawingsConvertURI: EMPTY,
      editDrawingScale(){},
      clearSession() { },
      convertDrawing() { },
      canDeleteDrawing() { },
      deleteDrawing() { },
      selectDrawing() { },
      createAnnotationGroup(payload: any) { },
     // addCanvasCommand(command: CanvasCommand) { },
      loadAnnotationsForDrawing(drawingId: string) { },
      loadAllScales() { },
      setScaleOnDrawing(scale, drawing) { },
      saveCalibratedDrawingScale(){},
      toggleManageWbsSlider() { },
    };

    const drawingFacadeStub = <any>{
      loaded$: of([]),
      loadAll() { },
      allDrawingScales$: of([]),
      activeDrawingScale$: of({}),
      selectedDrawing$: of({
        id: 'mockDrawingId1',
        name: 'MockSVGDrawing',
        src: '../../assets/testDrawings/testPlan.svg',
        scale: {
          id: 'scale1',
          name: "1' = 10 feet",
          screenLength: 1.0,
          scaleType: 'Engineering',
          screenUoM: {
            id: '5786b056abcf3357ba547080',
            name: 'Inches',
            abbreviation: 'In',
            isMetric: false,
          },
          drawingLength: 10.0,
          drawingUoM: {
            id: '57868145abcf3357ba547073',
            name: 'Feet',
            abbreviation: 'ft',
            isMetric: false,
          },
          order: 200,
        },
      }),
      selectedScale$: of({}),
      suggestedScale$: of({}),
      allDrawings$: of(),
      loadAllScales() { },
      deleteDrawing() { },
    };

    annotationsFacadeStub = <any>{
      annotationGroups$: of([]),
      flattenedAnnotations$: of([]),
      takeoffActive$: of(),
      currentAnnotation$: of(),
      isCanvasRefreshEnabled$: of(),
      deleteAnnotationGroupById(){},
      toggleCanvasRefresh() { },
      activeCanvasCommand$:of(),
      loadAnnotationsForDrawing(drawingId: string) { },
      setActiveCanvasCommand(command: any) {},
      updateCurrentAnnotationGroup(){},
      saveNonTakeoffAnnotations(){},
    };
    await TestBed.configureTestingModule({
      declarations: [
          DrawingsCanvasBaseComponent,
          MockMepCanvasComponent,
          MockDrawingTabComponent,
          MockCanvasToolbarComponent,
          DxPopupTestDoubleComponent,
          DxTemplateStubDirective,
          MockComponent(CreateWorkspacePopupComponent)
        ],
      imports:[TranslocoTestingModule],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: AnnotationObjectInfo, useFactory: () => annotationObjectInfo },
        { provide: ToolsService, useFactory: () => toolsServiceStub },
        { provide: Store, useFactory: () => ({ select: () => of(), dispatch: () => { }, pipe: () => { } }) },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: AnnotationsFacade, useFactory: () => annotationsFacadeStub },
        { provide: DrawingsFacade, useFactory: () => drawingFacadeStub },
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DrawingsCanvasBaseComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('created with defaults', () => {

    it('should call convertDrawing on drawingUploadComplete', () => {
      const stateService = TestBed.inject(StateService);
      const convertDrawingSpy = spyOn(stateService, 'convertDrawing').and.callThrough();
      component.onDrawingUploadComplete(<any>{ response: { convertId: '123' }, file: { name: 'test-file' } });
      fixture.detectChanges();
      expect(convertDrawingSpy).toHaveBeenCalled();
    });

    it('should call clearSession on drawingUploadFailed when http status is 401', () => {
      const stateService = TestBed.inject(StateService);
      const clearSessionSpy = spyOn(stateService, 'clearSession').and.callThrough();
      component.onDrawingUploadFailed(<any>{ httpStatus: 401 });
      fixture.detectChanges();
      expect(clearSessionSpy).toHaveBeenCalled();
    });

    it('should NOT call clearSession on drawingUploadFailed when http status is NOT 401', () => {
      const stateService = TestBed.inject(StateService);
      const clearSessionSpy = spyOn(stateService, 'clearSession').and.callThrough();
      component.onDrawingUploadFailed(<any>{ httpStatus: 200 });
      fixture.detectChanges();
      expect(clearSessionSpy).not.toHaveBeenCalled();
    });

    it('get headers$ should return the auth token', () => {
      const mockAuthObj = of({ Authorization: 'test-token' });
      const getHeaderSpy = spyOnProperty(component, 'headers$', 'get').and.returnValue(mockAuthObj);
      const headers = component.headers$;
      expect(headers).toEqual(mockAuthObj);
    });

    it('get uploadUrl() should return the upload url', () => {
      const uploadUrlSpy = spyOnProperty(component, 'uploadUrl', 'get').and.returnValue('mock-upload-url');
      const uploadUrl = component.uploadUrl;
      fixture.detectChanges();
      expect(uploadUrl).toEqual('mock-upload-url');
    });

    it('onDrawingSearchChanged() should update the observable containing the search text', () => {
      const expected = 'search123';
      component.onDrawingSearchChanged(expected);
      component.drawingSearchText$.subscribe((searchText) => {
        expect(searchText).toEqual(expected);
      });
    });

    it('should set the list of drawings including "conversion" drawings in ngOnInit', () => {
      fixture.componentInstance.drawingsAndConversions$.subscribe((combined) => {
        const found = combined.find((d) => d.isConverting === true);
        expect(combined.length).toEqual(5);
        expect(found.id).toEqual('conversionDrawingAbc123');
      });
    });

    it('should not break if allDrawings$ emits null', () => {
      const stateService = TestBed.inject(StateService);

      stateService.allDrawings$ = of(null);

      // Now create component
      fixture = TestBed.createComponent(DrawingsCanvasBaseComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component).toBeTruthy();
    });

    it('should set the selected estimate id on ngOnInit', () => {
      const stateService = TestBed.inject(StateService);
      stateService.selectedEstimateId$ = of('Estimate123');
      component.selectedEstimateId = null;
      component.ngOnInit();
      fixture.detectChanges();
      expect(component.selectedEstimateId).toEqual('Estimate123');
    });

    it('should set the currentScale when currentDrawingScale$ emits a value on ngOnInit',() =>{
      const stateService = TestBed.inject(StateService);
      stateService.currentDrawingScale$ = of(<any>{ id:'test-scale-1'});
      component.currentScale = null;
      component.ngOnInit();
      fixture.detectChanges();
      expect(component.currentScale).toEqual({ id:'test-scale-1'});
    });

    //Not required as it is handled in the reducer.
    // it('should call stateService selectDrawing with first drawing if no drawing selected', () => {
    //   const stateService = TestBed.inject(StateService);
    //
    //   spyOn(stateService, 'selectDrawing');
    //
    //   stateService.selectedDrawing$ = of(null);
    //
    //   // Now create component
    //   fixture = TestBed.createComponent(DrawingsCanvasBaseComponent);
    //   component = fixture.componentInstance;
    //   fixture.detectChanges();
    //
    //   expect(stateService.selectDrawing).toHaveBeenCalledWith('mockDrawingId1');
    // });

  });

  describe('list of drawings in dropdown', () => {
    it('should contain all drawings if search text is empty string', () => {
      const stateService = <any>TestBed.inject(StateService);
      stateService.allDrawings$ = of([
        { id: 'id1', name: 'ABC', order: 1, isDigitalDrawing: true },
        { id: 'id2', name: 'abc', order: 2, isDigitalDrawing: true },
        { id: 'id3', name: 'def', order: 3, isDigitalDrawing: true },
      ]);

      fixture = TestBed.createComponent(DrawingsCanvasBaseComponent);
      component = fixture.componentInstance;
      component.drawingSearchText.next('');
      fixture.detectChanges();

      component.drawings$.subscribe((drawings) => {
        expect(drawings.length).toEqual(3);
      });
    });

    it('should contain only the drawings that match the search text', () => {
      const stateService = <any>TestBed.inject(StateService);
      stateService.allDrawings$ = of([
        { id: 'id1', name: 'ABC', order: 1, isDigitalDrawing: true },
        { id: 'id2', name: 'abc', order: 2, isDigitalDrawing: true },
        { id: 'id3', name: 'def', order: 3, isDigitalDrawing: true },
      ]);

      fixture = TestBed.createComponent(DrawingsCanvasBaseComponent);
      component = fixture.componentInstance;
      component.drawingSearchText.next('aBc');
      fixture.detectChanges();

      component.drawings$.subscribe((drawings) => {
        expect(drawings.length).toEqual(2);
        expect(drawings.some((d) => d.name === 'abc')).toEqual(true);
        expect(drawings.some((d) => d.name === 'def')).toEqual(false);
      });
    });

    it('should place the "No drawing" drawing at the head of the list', () => {
      const stateService = <any>TestBed.inject(StateService);
      stateService.allDrawings$ = of([
        { id: 'id1', name: 'ABC', order: 1, isDigitalDrawing: true },
        { id: 'id2', name: 'abc', order: 2, isDigitalDrawing: true },
        { id: 'noDrawingId', name: 'No drawing', order: 1000000, isDigitalDrawing: true },
      ]);

      fixture = TestBed.createComponent(DrawingsCanvasBaseComponent);
      component = fixture.componentInstance;
      component.drawingSearchText.next('');
      fixture.detectChanges();

      component.drawings$.subscribe((drawings) => {
        expect(drawings[0].name).toEqual('No drawing');
        expect(drawings[0].id).toEqual('noDrawingId');
      });
    });

    // it('should select the first real drawing in the list if no selected drawing', () => {
    //   const stateService = <any>TestBed.inject(StateService);
    //   stateService.allDrawings$ = of([
    //     { id: 'noDrawingId', name: 'No drawing', order: 1000000, isDigitalDrawing: true },
    //     { id: 'id1', name: 'ABC', order: 1, isDigitalDrawing: true },
    //     { id: 'id2', name: 'abc', order: 2, isDigitalDrawing: true },
    //   ]);
    //   stateService.selectedDrawing$ = of(null);
    //   spyOn(stateService, 'selectDrawing');
    //
    //   fixture = TestBed.createComponent(DrawingsCanvasBaseComponent);
    //   component = fixture.componentInstance;
    //   component.drawingSearchText.next('');
    //   fixture.detectChanges();
    //
    //   expect(stateService.selectDrawing).toHaveBeenCalledWith('id1');
    // });
    //
    // it('should select the "no drawing" item in the list if no selected drawing and no other options', () => {
    //   const stateService = <any>TestBed.inject(StateService);
    //   stateService.allDrawings$ = of([
    //     { id: 'noDrawingId', name: 'No drawing', order: 1000000, isDigitalDrawing: true },
    //   ]);
    //   stateService.selectedDrawing$ = of(null);
    //   spyOn(stateService, 'selectDrawing');
    //
    //   fixture = TestBed.createComponent(DrawingsCanvasBaseComponent);
    //   component = fixture.componentInstance;
    //   component.drawingSearchText.next('');
    //   fixture.detectChanges();
    //
    //   expect(stateService.selectDrawing).toHaveBeenCalledWith('noDrawingId');
    // });
  });

  //Should happen when selectedDrawing$ emits a value.
  // describe('onSelectedDrawingChanged', () => {
  //   it('should ensure canvas refresh is enabled', () => {
  //     const annotationFacade = TestBed.inject(AnnotationsFacade);
  //     spyOn(annotationFacade, 'toggleCanvasRefresh');
  //     fixture = TestBed.createComponent(DrawingsCanvasBaseComponent);
  //     component = fixture.componentInstance;
  //
  //     component.onSelectedDrawingChanged({ id: 'selectedDrawingId_1234' });
  //
  //     expect(annotationFacade.toggleCanvasRefresh).toHaveBeenCalledWith(true);
  //   });
  // });

  describe('deleteDrawing', () => {
    it('should set isDeleteDialogVisible to false on calling onDeleteDialogHidden', () => {
      component.isDeleteDialogVisible = true;
      component.onDeleteDialogHidden(null);
      expect(component.isDeleteDialogVisible).toBe(false);
    });

    it('should set isDeleteDialogVisible to false on calling deleteDrawing', () => {
      const stateService = TestBed.inject(StateService);
      component.isDeleteDialogVisible = true;
      spyOn(stateService, 'deleteDrawing');
      component.deleteDrawing({ id: 'id' } as DrawingListModel);
      expect(component.isDeleteDialogVisible).toBe(false);
    });

    it('should set isRemoveDialogVisible to false on calling onRemoveDialogHidden', () => {
      component.isRemoveDialogVisible = true;
      component.onRemoveDialogHidden(null);
      expect(component.isRemoveDialogVisible).toBe(false);
    });

    it('should set drawingToDelete to null and activeAnnotations to null on calling deleteDrawing', () => {
      const stateService = TestBed.inject(StateService);
      const drawing = new DrawingListModel({ name: 'test' } as Drawing);
      spyOn(stateService, 'deleteDrawing');

      component.drawingToDelete = drawing;
      component.activeAnnotations = { id: "123456" };

      component.deleteDrawing({ id: 'id' } as DrawingListModel);

      expect(component.drawingToDelete).toBe(null);
      expect(component.activeAnnotations).toBe(null);
    });

    it('should set isDeleteDialogVisible to true if canDeleteDrawing is true', async () => {
      const stateService = TestBed.inject(StateService);
      spyOn(stateService, 'canDeleteDrawing').and.returnValue(of(true));
      component.isDeleteDialogVisible = false;
      await component.onDeleteDrawing({ id: 'id' } as DrawingListModel);
      fixture.detectChanges();
      expect(component.isDeleteDialogVisible).toBe(true);
    });

    it('should set isDeleteDialogVisible to false if canDeleteDrawing is false', async () => {
      const stateService = TestBed.inject(StateService);
      spyOn(stateService, 'canDeleteDrawing').and.returnValue(of(false));
      component.isDeleteDialogVisible = false;
      await component.onDeleteDrawing({ id: 'id' } as DrawingListModel);
      fixture.detectChanges();
      expect(component.isDeleteDialogVisible).toBe(false);
    });

    it('should set drawingToDelete if canDeleteDrawing is true', async () => {
      const stateService = TestBed.inject(StateService);
      spyOn(stateService, 'canDeleteDrawing').and.returnValue(of(true));
      component.drawingToDelete = null;
      await component.onDeleteDrawing({ id: 'id' } as DrawingListModel);
      fixture.detectChanges();
      expect(component.drawingToDelete).toEqual({ id: 'id' } as DrawingListModel);
    });

    it('should set isRemoveDialogVisible to true if canRemoveDrawing is false', async () => {
      const stateService = TestBed.inject(StateService);
      spyOn(stateService, 'canDeleteDrawing').and.returnValue(of(false));
      fixture.detectChanges();
      component.isRemoveDialogVisible = false;
      await component.onDeleteDrawing({ id: 'id' } as DrawingListModel);
      fixture.detectChanges();
      expect(component.isRemoveDialogVisible).toBe(true);
    });

    it('should set isRemoveDialogVisible to false if canDeleteDrawing is true', async () => {
      const stateService = TestBed.inject(StateService);
      spyOn(stateService, 'canDeleteDrawing').and.returnValue(of(true));
      component.isRemoveDialogVisible = false;
      await component.onDeleteDrawing({ id: 'id' } as DrawingListModel);
      fixture.detectChanges();
      expect(component.isRemoveDialogVisible).toBe(false);
    });
  });

  describe('isActiveTakeoff$', () => {
    it('should set isActiveTakeoff to true if takeoffActive$ emits true', fakeAsync(() => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      annotationsFacade.takeoffActive$ = of(true);

      fixture = TestBed.createComponent(DrawingsCanvasBaseComponent);
      component = fixture.componentInstance;
      component.isActiveTakeoff = false;

      fixture.detectChanges();
      flush();

      expect(component.isActiveTakeoff).toBe(true);
    }));

    it('should set isActiveTakeoff to false if takeoffActive$ emits false', fakeAsync(() => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      annotationsFacade.takeoffActive$ = of(false);

      fixture = TestBed.createComponent(DrawingsCanvasBaseComponent);
      component = fixture.componentInstance;
      component.isActiveTakeoff = true;

      fixture.detectChanges();
      flush();

      expect(component.isActiveTakeoff).toBe(false);
    }));
  });


  describe('isScaleSet', () => {
    it('should not set isScaleSet to true if activeDrawingScale$ has no data', () => {
      fixture = TestBed.createComponent(DrawingsCanvasBaseComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.isScaleSet).toBe(false);
    });

    // it('should set isScaleSet to true if activeDrawingScale$ has data', () => {
    //   const stateService = TestBed.inject(StateService);
    //   stateService.activeDrawingScale$ = of(<any>{ id: '123' });
    //
    //   fixture = TestBed.createComponent(DrawingsCanvasBaseComponent);
    //   component = fixture.componentInstance;
    //   component.ngOnInit();
    //   fixture.detectChanges();
    //
    //   expect(component.isScaleSet).toBe(true);
    // });

    it('should not set isScaleSet to true if activeDrawingScale$ has falsy data', () => {
      const stateService = TestBed.inject(StateService);
      stateService.activeDrawingScale$ = of(null);

      fixture = TestBed.createComponent(DrawingsCanvasBaseComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.isScaleSet).toBe(false);
    });
  });

  describe('canvas toolbar', () => {
    it('should stream the active canvas command on ngOnInit', () => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      const dummyCanvasCommand = <CanvasCommand>{ id: 'test-command-id', commandArgs: {}, executeImmediately: true };
      annotationsFacade.activeCanvasCommand$ = of(dummyCanvasCommand);

      component.activeCommand = null;
      component.activeCommandId = null;

      spyOn(component, 'streamActiveCanvasCommand');

      component.ngOnInit();
      fixture.detectChanges();

      expect(component.streamActiveCanvasCommand).toHaveBeenCalled();
    });

    it('streamActiveCanvasCommand emit should set the activeCommand on the component when executeImmediately', fakeAsync(() => {
      const dummyCanvasCommand = <CanvasCommand>{ id: 'test-command-id', commandArgs: {}, executeImmediately: true };
      component.activeCommand$ = of(dummyCanvasCommand);

      component.activeCommand = null;
      component.activeCommandId = null;

      component.streamActiveCanvasCommand();
      fixture.detectChanges();

      flush();

      expect(component.activeCommand).toEqual(dummyCanvasCommand);
      expect(component.activeCommandId).toEqual(dummyCanvasCommand.id);
    }));

    it('streamActiveCanvasCommand emit should NOT set the activeCommand on the component when NOT executeImmediately', fakeAsync(() => {
      const dummyCanvasCommand = <CanvasCommand>{ id: 'test-command-id', commandArgs: {}, executeImmediately: false };
      component.activeCommand$ = of(dummyCanvasCommand);

      component.activeCommand = null;
      component.activeCommandId = null;

      component.streamActiveCanvasCommand();
      fixture.detectChanges();

      flush();

      expect(component.activeCommand).toEqual(null);
      expect(component.activeCommandId).toEqual(null);
    }));

    it('onRotationChanged sets the current rotation', () => {
      component.currentRotation = -1;
      component.activeDrawing.rotation = 3;
      component.onRotationChangedEvent(<any>{ id: 'test-command' });
      expect(component.currentRotation).toEqual(component.activeDrawing.rotation);
    });

    it('onToolSelected calls setActiveCommand', () => {
      const setActiveCommandSpy = spyOn(component, 'setActiveCommand');
      component.onToolSelected(<any>{ id: 'test-command' });
      expect(setActiveCommandSpy).toHaveBeenCalled();
    });

    it('setActiveCommand should set the activeCommand', () => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      const addCanvasCommandSpy = spyOn(annotationsFacade, 'setActiveCanvasCommand');
      const command = <any>{ id: '1234', executeImmediately: true };

      component.setActiveCommand(command);
      expect(addCanvasCommandSpy).toHaveBeenCalled();
      expect(component.activeCommand).toEqual(command);
    });

    it('setActiveCommand should do anything if command is null', () => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      const addCanvasCommandSpy = spyOn(annotationsFacade, 'setActiveCanvasCommand');
      const oldActiveCommand = <any>{ executeImmediately: true };
      component.activeCommand = oldActiveCommand;

      component.setActiveCommand(null);
      expect(addCanvasCommandSpy).not.toHaveBeenCalled();
      expect(component.activeCommand).toEqual(oldActiveCommand); //nothings changed
    });

    it('should call setScaleOnDrawing passing the active scale associated with the drawing from state when the activeScale on the component is truthy', () => {
      const stateService = TestBed.inject(StateService);
      stateService.activeDrawingScale$ = of({ id: '123' });
      component.activeScale = { id: '456' };
      const setScaleSpy = spyOn(component, 'setScaleOnCanvas');

      component.streamActiveScale();

      expect(setScaleSpy).toHaveBeenCalledWith({ id: '123' });
    });

    it('should call setScaleOnDrawing with the default scale if state activeScale is undefined', () => {
      const stateService = TestBed.inject(StateService);
      stateService.activeDrawingScale$ = of(undefined);
      component.activeScale = { id: '123' };
      const setScaleSpy = spyOn(component, 'setScaleOnCanvas');

      component.streamActiveScale();

      expect(setScaleSpy).toHaveBeenCalledWith({
        id: 'defaultscale',
        identifier: {},
        name: 'en.graphicalTakeoff.drawingScale.noScaleSet',
        scaleType: 'NoScale',
        screenLength: 1,
        order: 0,
        screenUoM: {
          id: 'defaultuom1',
          name: 'Inches',
          abbreviation: 'In',
          isMetric: false,
        },
        drawingLength: 10,
        drawingUoM: {
          id: 'defaultuom2',
          name: 'Feet',
          abbreviation: 'ft',
          isMetric: false,
        },
      });
    });

    it('should call setScaleOnDrawing passing the active scale associated with the drawing from state when the activeScale on the component is truthy', () => {
      component.setScaleOnCanvas({ id: '123' });

      expect(component.activeScale).toEqual({ id: '123' });
    });

    it('onScaleChanged() calls setScaleOnDrawing() on the state service', () => {
      const stateService = TestBed.inject(StateService);
      const setScaleSpy = spyOn(stateService, 'setScaleOnDrawing');
      component.activeDrawing = <any>{ id: 'drawing1' };
      component.onScaleChanged(<any>{ id: 'test-scale' });
      expect(setScaleSpy).toHaveBeenCalled();
    });
  });

  describe('Calibration', () => {
    beforeEach(() => {
      const canvasElement = document.createElement('canvas');
      canvasElement.classList.add('upper-canvas');
      document.getElementsByClassName = jasmine.createSpy('HTML Element').and.returnValue([canvasElement]);
    });

    it('onCalibrateClicked sets isCalibratePaneVisible to true', () => {
      component.isCalibratePaneVisible = false;
      component.onCalibrateClicked(null);
      expect(component.isCalibratePaneVisible).toBeTruthy();
    });

    it('onCalibrateComplete sets isCalibratePaneVisible to false', () => {
      component.isCalibratePaneVisible = true;
      component.onCalibrateComplete();
      expect(component.isCalibratePaneVisible).toBeFalsy();
    });

    it('should call setCalibrationDisabled', () => {
      component.isCalibrationSet = false;
      component.setCalibrationDisabled();
      component.onCancelCalibrateScaleEvent();
      expect(component.isCalibrationSet).toBe(false);
    });

    it('isMetric is true if the scales$ unit of measure is metric', () => {
      component.isMetric = false;
      const scaleMock = of([{ drawingUoM: { isMetric: true } }] as Scale[]);
      component.scales$ = scaleMock;
      component.ngOnInit();
      expect(component.isMetric).toBeTruthy();
    });

    it('isMetric is false if the scales$ unit of measure is not metric', () => {
      component.isMetric = false;
      const scaleMock = of([{ drawingUoM: { isMetric: false } }] as Scale[]);
      component.scales$ = scaleMock;
      component.ngOnInit();
      expect(component.isMetric).toBeFalsy();
    });

    it('isMetric is false if the scales$ does not have a 0th element', () => {
      component.isMetric = false;
      const scaleMock = of([] as Scale[]);
      component.scales$ = scaleMock;
      component.ngOnInit();
      expect(component.isMetric).toBeFalsy();
    });

    it('isMetric is false if the scales$ is null', () => {
      component.isMetric = false;
      component.ngOnInit();
      expect(component.isMetric).toBeFalsy();
    });

    describe('canvasClickHandler', () => {
      it('should set isCalibrateCanvasClicked to true if it is false', () => {
        component.isCalibrateCanvasClicked = false;

        component.canvasClickHandler();

        expect(component.isCalibrateCanvasClicked).toBeTruthy();
      });

      it('should set isCalibrationSet to true if it is false and isCalibrateCanvasClicked is true', () => {
        component.isCalibrateCanvasClicked = true;
        component.isCalibrationSet = false;
        const inputElement = document.createElement('input');
        inputElement.id = 'paneInput';
        document.getElementById = jasmine.createSpy('HTML Element').and.returnValue(inputElement);
        spyOn(inputElement, 'focus');

        component.canvasClickHandler();

        expect(component.isCalibrationSet).toBeTruthy();
      });

      it('should call inputElement.focus if isCalibrateCanvasClicked is true', fakeAsync(() => {
        component.isCalibrateCanvasClicked = true;
        const inputElement = document.createElement('input');
        inputElement.id = 'paneInput';
        document.getElementById = jasmine.createSpy('HTML Element').and.returnValue(inputElement);
        const focusSpy = spyOn(inputElement, 'focus');

        component.canvasClickHandler();
        tick(5);
        fixture.detectChanges();

        expect(focusSpy).toHaveBeenCalled();
      }));
    });

    describe('onCalibrateInputChanged', () => {
      it('should call setActiveCommand with knownValue', () => {
        const commandSpy = spyOn(component, 'setActiveCommand');

        component.onCalibrateInputChanged(123);

        expect(commandSpy).toHaveBeenCalled();
      });
    });

    describe('onCalibrateComplete', () => {
      it('should call saveCalibratedDrawingScale, editDrawingScale and updateAnnotationsAndEstimateItemsForScaleChange from stateService with metric scale', () => {
        const stateService = TestBed.inject(StateService);

        component.activeDrawing = {
          id: 'activeDrawingId',
          scaleId: 'originalScaleId',
        };

        component.calculatedScale = {
          id: 'newScaleId',
          drawingId: 'drawingId',
          drawingUoM: {
            isMetric: true,
          },
          screenLength: '10',
          drawingLength: '1',
        };

        spyOn(stateService, 'saveCalibratedDrawingScale');
        spyOn(stateService, 'editDrawingScale');
        spyOn(component, 'onCancelCalibrateScaleEvent');

        component.onCalibrateComplete();

        expect(stateService.saveCalibratedDrawingScale).toHaveBeenCalledWith(
            jasmine.objectContaining({
              name: '10.00cm = 1.00m',
            })
        );
        expect(stateService.editDrawingScale).toHaveBeenCalled();
        expect(component.onCancelCalibrateScaleEvent).toHaveBeenCalled();
      });

      it('should call saveCalibratedDrawingScale and editDrawingScale from stateService with imperial scale', () => {
        const stateService = TestBed.inject(StateService);

        component.activeDrawing = {
          id: 'activeDrawingId',
          scaleId: 'originalScaleId',
        };

        component.calculatedScale = {
          id: 'newScaleId',
          drawingId: 'drawingId',
          drawingUoM: {
            isMetric: false,
          },
          screenLength: '10',
          drawingLength: '1',
        };

        spyOn(stateService, 'saveCalibratedDrawingScale');
        spyOn(stateService, 'editDrawingScale');
        spyOn(component, 'onCancelCalibrateScaleEvent');

        component.onCalibrateComplete();

        expect(stateService.saveCalibratedDrawingScale).toHaveBeenCalledWith(
            jasmine.objectContaining({
              name: '10.00" = 1\'',
            })
        );
        expect(stateService.editDrawingScale).toHaveBeenCalled();
        expect(component.onCancelCalibrateScaleEvent).toHaveBeenCalled();
      });

      it('isCalibratePaneVisible should be set to false', () => {
        component.isCalibratePaneVisible = true;

        component.onCalibrateComplete();

        expect(component.isCalibratePaneVisible).toBeFalsy();
      });
    });

    describe('onCalibrateCancel', () => {
      it('should call onCancelCalibrateScaleEvent() and set the isCalibratePaneVisible to false and open the scale selector', fakeAsync(() => {
        component.activeDrawing = {
          id: 'activeDrawingId',
          scaleId: 'originalScaleId',
        };
        component.calculatedScale = {
          id: 'newScaleId',
          drawingId: 'drawingId',
          drawingUoM: {
            isMetric: true,
          },
          screenLength: '10',
          drawingLength: '1',
        };
        component.isCalibratePaneVisible = true;

        spyOn(component, 'onCancelCalibrateScaleEvent');
        spyOn(component.canvasToolbar, 'openScaleSelector');
        component.onCalibrateCancel();
        flush();
        expect(component.onCancelCalibrateScaleEvent).toHaveBeenCalled();
        expect(component.canvasToolbar.openScaleSelector).toHaveBeenCalled();
      }));
    });
  });

  describe('Canvas - onNotifyUser', () => {
    it('should return immediately if event is null', () => {
      const clearSpy = spyOn(component, 'clearActiveCommand');
      component.onNotifyUser(null);

      expect(clearSpy).not.toHaveBeenCalled();
    });

    it('should set calculatedScale and call clearActiveCommand with the commandId if called with presentCalibratedScaleCallBack', () => {
      const calculatedScale = 'calculatedScale';
      const activeCommandId = 'activeCommandId';
      const event = {
        name: CANVAS_CALLBACK.presentCalibratedScaleCallBack,
        data: { calculatedScale: calculatedScale },
      };
      const clearSpy = spyOn(component, 'clearActiveCommand');
      component.activeCommandId = activeCommandId;

      component.onNotifyUser(event);
      fixture.detectChanges();

      expect(component.calculatedScale).toEqual(calculatedScale);
      expect(clearSpy).toHaveBeenCalledWith(activeCommandId);
    });

    it('should call clearActiveCommand with the commandId if called with calibrationCompleteCallBack', () => {
      const activeCommandId = 'activeCommandId';
      const event = { name: CANVAS_CALLBACK.calibrationCompleteCallBack };
      const clearSpy = spyOn(component, 'clearActiveCommand');
      component.activeCommandId = activeCommandId;

      component.onNotifyUser(event);
      fixture.detectChanges();

      expect(clearSpy).toHaveBeenCalledWith(activeCommandId);
    });

    it('should set calculatedScale and NOT call clearActiveCommand with the commandId if called with presentCalibratedScaleCallBack and activeCommandId is null', () => {
      const calculatedScale = 'calculatedScale';
      const activeCommandId = null;
      const event = {
        name: CANVAS_CALLBACK.presentCalibratedScaleCallBack,
        data: { calculatedScale: calculatedScale },
      };
      const clearSpy = spyOn(component, 'clearActiveCommand');
      component.activeCommandId = activeCommandId;

      component.onNotifyUser(event);
      fixture.detectChanges();

      expect(component.calculatedScale).toEqual(calculatedScale);
      expect(clearSpy).not.toHaveBeenCalled();
    });

    it('should NOT call clearActiveCommand with the commandId if called with calibrationCompleteCallBack and activeCommandId is null', () => {
      const activeCommandId = null;
      const event = { name: CANVAS_CALLBACK.calibrationCompleteCallBack };
      const clearSpy = spyOn(component, 'clearActiveCommand');
      component.activeCommandId = activeCommandId;

      component.onNotifyUser(event);
      fixture.detectChanges();

      expect(clearSpy).not.toHaveBeenCalled();
    });

    it('should update the count and call updateCurrentAnnotationGroup method on the stateService with all raw shape data', () => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      const updateCurrentAnnotationGroupSpy = spyOn(annotationsFacade, 'updateCurrentAnnotationGroup');

      const dummyRawShapes: Annotation[] = [<Annotation>{ type: 'circle' }, <Annotation>{ type: 'circle' }];

      const dummyEvent = { name: CANVAS_CALLBACK.getCurrentRunCallBack, data: { currentRun: [...dummyRawShapes] } };

      const extractRawShapeSpy = spyOn(component, 'extractRawShapes');

      component.activeCommand = <CanvasCommand>{
        commandArgs: {},
      };

      component.onNotifyUser(dummyEvent);
      fixture.detectChanges();

      expect(extractRawShapeSpy).toHaveBeenCalled();
      expect(updateCurrentAnnotationGroupSpy).toHaveBeenCalled();
    });

    it('should NOT update the count and call updateCurrentAnnotationGroup method on the stateService when the activeCommand is null', () => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      const updateCurrentAnnotationGroupSpy = spyOn(annotationsFacade, 'updateCurrentAnnotationGroup');

      const dummyRawShapes: Annotation[] = [<Annotation>{ type: 'circle' }, <Annotation>{ type: 'circle' }];

      const dummyEvent = { name: CANVAS_CALLBACK.getCurrentRunCallBack, data: { currentRun: [...dummyRawShapes] } };

      const extractRawShapeSpy = spyOn(component, 'extractRawShapes');

      component.activeCommand = null;
      fixture.detectChanges();
      component.onNotifyUser(dummyEvent);
      fixture.detectChanges();

      expect(extractRawShapeSpy).not.toHaveBeenCalled();
      expect(updateCurrentAnnotationGroupSpy).not.toHaveBeenCalled();
    });

    it('should call EndRun when called with endRunCallBack', () => {
      const stateService = TestBed.inject(StateService);
      spyOn(component, 'endRun');
      const event = { name: CANVAS_CALLBACK.endRunCallBack, data: { takeoffId: null, groupId: 'groupId_234' } };

      component.onNotifyUser(event);
      fixture.detectChanges();

      expect(component.endRun).toHaveBeenCalled();
    });
    it('should set takeoffIdToDelete to the takeoffId of the object passed in and set isDeleteTakeoffDialogVisible to true when called with deleteAnnotationCallBack', () => {
      const event = { name: CANVAS_CALLBACK.deleteAnnotationCallBack, data: { takeoffId: '123456' } };
      component.takeoffIdToDelete = null;
      component.isDeleteTakeoffDialogVisible = false;

      component.onNotifyUser(event);
      fixture.detectChanges();

      expect(component.takeoffIdToDelete).toBe('123456');
      expect(component.isDeleteTakeoffDialogVisible).toBe(true);
    });

    it('should call deleteAnnotationGroupById on the stateservice passing in the groupId if takeoffId of the object passed in is null when called with deleteAnnotationCallBack', () => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      const deleteAnnotationGroupByIdSpy = spyOn(annotationsFacade, 'deleteAnnotationGroupById');
      const event = {
        name: CANVAS_CALLBACK.deleteAnnotationCallBack,
        data: { takeoffId: null, groupId: 'groupId_234' },
      };

      component.takeoffIdToDelete = null;
      component.onNotifyUser(event);
      fixture.detectChanges();

      expect(component.takeoffIdToDelete).toBe(null);
      expect(annotationsFacade.deleteAnnotationGroupById).toHaveBeenCalledWith('groupId_234');
    });
  });
  describe('Canvas - onDataChanged()', () => {
    it('should do nothing if invalid event action', () => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      const fixture = TestBed.createComponent(DrawingsCanvasBaseComponent);
      const component = fixture.componentInstance;
      const fakeEvent = { action: null };
      spyOn(annotationsFacade, 'saveNonTakeoffAnnotations');
      component.onDataChanged(fakeEvent);

      expect(annotationsFacade.saveNonTakeoffAnnotations).not.toHaveBeenCalled();
    });

    describe('on "save" action', () => {
      describe('if annotation is non-takeoff', () => {
        beforeEach(() => {
          annotationObjectInfo.isTakeoffType = () => false;
        });


        it(`should save the annotation's group as non-takeoff annotations`, () => {
          const mockObject = <any>{ groupType: 'shapeName', groupId: 'a1', id: 'foo42' };
          const mockCanvasObjects = [mockObject, { ...mockObject, id: 'foo43' }];
          const fakeEvent = {
            action: 'save',
            data: { objects: mockCanvasObjects, options: { runEnded: false, isNew: false } },
          };
          const annotationsFacadeStub = TestBed.inject(AnnotationsFacade);
          fixture = TestBed.createComponent(DrawingsCanvasBaseComponent);
          component = fixture.componentInstance;
          const extractSpy = spyOn(component, 'extractRawShapes').and.returnValue(mockCanvasObjects);
          spyOn(annotationsFacadeStub, 'saveNonTakeoffAnnotations');
          component.selectedEstimateId = 'b2';
          component.activeDrawing = <any>{ id: 'c3' };
          component.activeCommandId = null;

          const expectedAnnotationGroup = <any>{
            id: 'a1',
            drawingId: 'c3',
            estimateId: 'b2',
            measureType: null,
            estimateLineItemId: null,
            annotations: mockCanvasObjects,
          };

          component.onDataChanged(fakeEvent);

          expect(annotationsFacadeStub.saveNonTakeoffAnnotations).toHaveBeenCalledWith(expectedAnnotationGroup);
          expect(extractSpy).toHaveBeenCalledWith(mockCanvasObjects, false);
        });
      });

      describe('if annotation is takeoff', () => {
        beforeEach(() => {
          annotationObjectInfo.isTakeoffType = () => true;
        });


        it('should NOT save as non-takeoff', () => {
          const mockObject = <any>{ groupType: 'shapeName', groupId: 'a1', id: 'foo42' };
          const mockCanvasObjects = [mockObject, { ...mockObject, id: 'foo43' }];
          const fakeEvent = {
            action: 'save',
            data: { objects: mockCanvasObjects, options: { runEnded: true, isNew: false } },
          };
          const annotationsFacadeStub = TestBed.inject(AnnotationsFacade);
          fixture = TestBed.createComponent(DrawingsCanvasBaseComponent);
          component = fixture.componentInstance;
          const extractSpy = spyOn(component, 'extractRawShapes').and.returnValue(mockCanvasObjects);
          spyOn(annotationsFacadeStub, 'saveNonTakeoffAnnotations');
          component.onDataChanged(fakeEvent);

          expect(annotationsFacadeStub.saveNonTakeoffAnnotations).not.toHaveBeenCalled();
          expect(extractSpy).not.toHaveBeenCalled();
        });

        it('should emit canvasAnnotationsUpdated ' +
            'if there are annotations passed in' +
            ' and the takeoff id corresponds to the itemId in the annotationGroups collection', () => {

          const fixture = TestBed.createComponent(DrawingsCanvasBaseComponent);
          const component = fixture.componentInstance;
          const canvasAnnotationsUpdatedSpy =  spyOn(component.canvasAnnotationsUpdated, 'emit');
          const annotationObjectInfo = TestBed.inject(AnnotationObjectInfo);
          spyOn(component, 'extractRawShapes').and.returnValue(<any>[
            { id: '1', takeoffId: 'est1234' },
            { id: '2', takeoffId: 'est1234' },
            { id: '3', takeoffId: 'est1234' },
          ]);

          spyOn(annotationObjectInfo, 'isTakeoffType').and.returnValue(true);

          component.annotationGroups = <any>[{ estimateLineItemId: 'est1234' }];
          const data = {
            objects: [
              { id: '1', takeoffId: 'est1234' },
              { id: '2', takeoffId: 'est1234' },
              { id: '3', takeoffId: 'est1234' },
            ],
            groupCount: { countedLength: 456.25 },
            options: { runEnded: false, isNew: false }
          };

          const expectedResult = {
            estimateLineItemId: 'est1234',
            annotations: [
              { id: '1', takeoffId: 'est1234' },
              { id: '2', takeoffId: 'est1234' },
              { id: '3', takeoffId: 'est1234' },
            ],
          };
          const fakeEvent = {
            action: 'save',
            data,
          };
          component.onDataChanged(fakeEvent);

          expect(canvasAnnotationsUpdatedSpy).toHaveBeenCalledWith({ annotationGroup: expectedResult, quantity: 456.25 });
        });

        it('should not emit canvasAnnotationsUpdated if there are no annotations passed in ', () => {
          const fixture = TestBed.createComponent(DrawingsCanvasBaseComponent);
          const component = fixture.componentInstance;
          const canvasAnnotationsUpdatedSpy =  spyOn(component.canvasAnnotationsUpdated, 'emit');
          spyOn(component, 'extractRawShapes').and.returnValue(<any>[
            { id: '1', takeoffId: 'est1234' },
            { id: '2', takeoffId: 'est1234' },
            { id: '3', takeoffId: 'est1234' },
          ]);

          component.annotationGroups = <any>[{ estimateLineItemId: 'est1234' }];
          const data = {
            objects: [],
            groupCount: { countedLength: 456.25 },
            options: { runEnded: true, isNew: false }
          };
          const fakeEvent = {
            action: 'save',
            data,
          };
          component.onDataChanged(fakeEvent);

          expect(canvasAnnotationsUpdatedSpy).not.toHaveBeenCalled();
        });

        it('should NOT emit canvasAnnotationsUpdated if there are no annotations passed but runEnded is true', () => {
          const fixture = TestBed.createComponent(DrawingsCanvasBaseComponent);
          const component = fixture.componentInstance;
          const canvasAnnotationsUpdatedSpy =  spyOn(component.canvasAnnotationsUpdated, 'emit');
          spyOn(component, 'extractRawShapes').and.returnValue(<any>[
            { id: '1', takeoffId: 'est1234' },
            { id: '2', takeoffId: 'est1234' },
            { id: '3', takeoffId: 'est1234' },
          ]);

          component.annotationGroups = <any>[{ estimateLineItemId: 'est_valid' }];
          const data = {
            objects: [],
            groupCount: { countedLength: 0 },
            options: { runEnded: true, isNew: false }
          };
          const fakeEvent = {
            action: 'save',
            data,
          };
          component.onDataChanged(fakeEvent);

          expect(canvasAnnotationsUpdatedSpy).not.toHaveBeenCalled();
        });

        it('should emit canvasAnnotationsUpdated if there are annotations passed in but the takeoff id doesnt correspond to itemId in the annotationGroups collection', () => {
          const fixture = TestBed.createComponent(DrawingsCanvasBaseComponent);
          const component = fixture.componentInstance;
          const canvasAnnotationsUpdatedSpy =  spyOn(component.canvasAnnotationsUpdated, 'emit');
          spyOn(component, 'extractRawShapes').and.returnValue(<any>[
            { id: '1', takeoffId: 'est1234' },
            { id: '2', takeoffId: 'est1234' },
            { id: '3', takeoffId: 'est1234' },
          ]);

          component.annotationGroups = <any>[{ estimateLineItemId: 'est_notvalid' }];
          const data = {
            objects: [
              { id: '1', takeoffId: 'est1234' },
              { id: '2', takeoffId: 'est1234' },
              { id: '3', takeoffId: 'est1234' },
            ],
            groupCount: { countedLength: 456.25 },
            options: { runEnded: true, isNew: false }
          };
          const fakeEvent = {
            action: 'save',
            data,
          };
          component.onDataChanged(fakeEvent);

          expect(canvasAnnotationsUpdatedSpy).not.toHaveBeenCalled();
        });

        it('should set the quantity to the countedCount if the CountedLength is 0', () => {


          const fixture = TestBed.createComponent(DrawingsCanvasBaseComponent);
          const component = fixture.componentInstance;
          spyOn(component.canvasAnnotationsUpdated, 'emit');
          spyOn(component, 'extractRawShapes').and.returnValue(<any>[
            { id: '1', takeoffId: 'est1234' },
            { id: '2', takeoffId: 'est1234' },
            { id: '3', takeoffId: 'est1234' },
          ]);

          component.annotationGroups = <any>[{ estimateLineItemId: 'est1234' }];
          const data = {
            objects: [
              { id: '1', takeoffId: 'est1234' },
              { id: '2', takeoffId: 'est1234' },
              { id: '3', takeoffId: 'est1234' },
            ],
            groupCount: {
              countedLength: 0,
              countedCount: 8,
            },
            options: { runEnded: false, isNew: false }
          };

          const expectedResult = {
            estimateLineItemId: 'est1234',
            annotations: [
              { id: '1', takeoffId: 'est1234' },
              { id: '2', takeoffId: 'est1234' },
              { id: '3', takeoffId: 'est1234' },
            ],
          };

          const fakeEvent = {
            action: 'save',
            data,
          };
          component.onDataChanged(fakeEvent);

          expect(component.canvasAnnotationsUpdated.emit).toHaveBeenCalledWith({ annotationGroup: expectedResult,quantity:  8});
        });
      });
    });
  });
  describe('Canvas - onCanvasInputRequiredEvent', () => {
    describe('on "createWorkspaceCallback"', () => {
      it('should display create workspace popup', () => {
        const fixture = TestBed.createComponent(DrawingsCanvasBaseComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();
        const popup: CreateWorkspacePopupComponent = fixture.debugElement.query(
            By.directive(CreateWorkspacePopupComponent)
        ).componentInstance;

        spyOn(popup, 'display');
        component.onCanvasInputRequiredEvent({
          name: CANVAS_CALLBACK.createWorkspaceCallback,
          type: CANVAS_CALLBACK_TYPE.input,
          data: { workspace: { id: 'workspaceId' } },
        });

        expect(popup.display).toHaveBeenCalledWith({ workspace: { id: 'workspaceId' } });
      });
    })
  });
  describe('extractRawShapes()', () => {
    it('should return an array of parsed raw shape objects with the takeoff id set', () => {
      const fixture = TestBed.createComponent(DrawingsCanvasBaseComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.selectedItemId = 'e1';

      const mockObject = <any>{
        id: 'a1',
        rawShape:
            '{"str":"str", "num":-42.42, "bit":false, "obj":{"key":"val"}, "groupType":"rectangle", "groupId":"g1"}',
      };
      const mockCanvasObjects = [mockObject, {...mockObject, id: 'a2'}, {...mockObject, id: 'a3'}];

      const result = <any>component.extractRawShapes(mockCanvasObjects, true);

      expect(result[0].str).toEqual('str');
      expect(result[0].bit).toEqual(false);
      expect(result[0].obj.key).toEqual('val');
      expect(result[0].groupType).toEqual('rectangle');
      expect(result[0].groupId).toEqual('g1');
      expect(result[0].takeoffId).toEqual('e1');
      expect(result.length).toEqual(3);
    });

    //   it('should return an array of parsed raw shape objects with the takeoff id NOT set', () => {
    //     const fixture = TestBed.createComponent(DrawingsCanvasBaseComponent);
    //     component = fixture.componentInstance;
    //     fixture.detectChanges();
    //
    //     component.selectedItemId = 'e1';
    //     const mockObject = <any>{
    //       id: 'a1',
    //       rawShape:
    //           '{"str":"str", "num":-42.42, "bit":false, "obj":{"key":"val"}, "groupType":"rectangle", "groupId":"g1"}',
    //     };
    //     const mockCanvasObjects = [mockObject, { ...mockObject, id: 'a2' }, { ...mockObject, id: 'a3' }];
    //
    //     const result = <any>component.extractRawShapes(mockCanvasObjects, false);
    //
    //     expect(result[0].takeoffId).toBeFalsy();
    //   });
  });

  it('should set activeAnnotations with data from drawingAnnotations$ on ngOnInit', () => {
    const annotationsFacade = TestBed.inject(AnnotationsFacade);

    component.ngOnInit();
    fixture.detectChanges();

    annotationsFacade.flattenedAnnotations$ = of(<any>[{ key1: 'value1' }]);
    component.ngOnInit();

    fixture.detectChanges();
    expect(component.activeAnnotations[0].key1).toBe('value1');
  });

  describe('delete button clicked', () => {
    it('should call deleteTakeoff with the estimateLIneItemId when delete is clicked', () => {
      component.takeoffIdToDelete = '123456';
      const buttonElement = fixture.debugElement.query(By.css('#deleteTakeoffItemDialog'));

      spyOn(component.canvasAnnotationsDeleted, 'emit');

      buttonElement.triggerEventHandler('click', null);
      fixture.detectChanges();

      fixture.whenStable().then(() => {
        expect(component.canvasAnnotationsDeleted.emit).toHaveBeenCalled();
      });
    });
  });
  describe('onDeleteTakeoffDialogHidden', () => {
    it('should set isDeleteTakeoffDialogVisible to false', () => {
      component.isDeleteTakeoffDialogVisible = true;
      component.onDeleteTakeoffDialogHidden();
      expect(component.isDeleteTakeoffDialogVisible).toBe(false);
    });
  });

  it('clearActiveCommand() should set the activeCommandId and activeCommand to null', () => {
    component.activeCommandId = '123';
    component.activeCommand = <any>{ id: '123'};
    component.clearActiveCommand('123');
    fixture.detectChanges();
    expect(component.activeCommand).toBeFalsy();
    expect(component.activeCommandId).toBeFalsy();
  });

  it('deleteAnnotations() should emit canvasAnnotationsDeleted with takeoff ItemId to delete', () => {
    component.takeoffIdToDelete = '123';
    spyOn(component.canvasAnnotationsDeleted, 'emit');
    component.deleteAnnotations();
    fixture.detectChanges();
    expect(component.canvasAnnotationsDeleted.emit).toHaveBeenCalledWith({
      itemId: '123',
      itemDescription: null
    });
  });

  it('endRun() should emit runEnded event', () => {
    spyOn(component.runEnded, 'emit');
    component.endRun();
    fixture.detectChanges();
    expect(component.runEnded.emit).toHaveBeenCalled();
  });
  // describe('isActiveTakeoff$', () => {
  //   it('should set isActiveTakeoff to true if currentAnnotation group has annotations', fakeAsync(() => {
  //     const stateService = TestBed.inject(StateService);
  //     stateService.currentAnnotation$ = of(<any>{
  //       annotations: [{ id: 'test' }],
  //     });
  //
  //     fixture = TestBed.createComponent(GraphicalTakeoffComponent);
  //     component = fixture.componentInstance;
  //     component.isActiveTakeoff = false;
  //
  //     fixture.detectChanges();
  //     flush();
  //
  //     expect(component.isActiveTakeoff).toBe(true);
  //   }));
  //
  //   it('should set isActiveTakeoff to false if currentAnnotation group has no annotations', fakeAsync(() => {
  //     const stateService = TestBed.inject(StateService);
  //     stateService.currentAnnotation$ = of(<any>{
  //       annotations: [],
  //     });
  //
  //     fixture = TestBed.createComponent(GraphicalTakeoffComponent);
  //     component = fixture.componentInstance;
  //     component.isActiveTakeoff = true;
  //
  //     fixture.detectChanges();
  //     flush();
  //
  //     expect(component.isActiveTakeoff).toBe(false);
  //   }));
  //
  //   it('should set isActiveTakeoff to false if currentAnnotation group is null', fakeAsync(() => {
  //     const stateService = TestBed.inject(StateService);
  //     stateService.currentAnnotation$ = of(null);
  //
  //     fixture = TestBed.createComponent(GraphicalTakeoffComponent);
  //     component = fixture.componentInstance;
  //     component.isActiveTakeoff = true;
  //
  //     fixture.detectChanges();
  //     flush();
  //
  //     expect(component.isActiveTakeoff).toBe(false);
  //   }));
  //
  //   it('should set isActiveTakeoff to false if currentAnnotation group annotations is null', fakeAsync(() => {
  //     const stateService = TestBed.inject(StateService);
  //     stateService.currentAnnotation$ = of(<any>{
  //       annotations: null,
  //     });
  //
  //     fixture = TestBed.createComponent(GraphicalTakeoffComponent);
  //     component = fixture.componentInstance;
  //     component.isActiveTakeoff = true;
  //
  //     fixture.detectChanges();
  //     flush();
  //
  //     expect(component.isActiveTakeoff).toBe(false);
  //   }));
  // });
  // it('should stream the active canvas command on ngOnInit', () => {
  //   const stateService = TestBed.inject(StateService);
  //   const dummyCanvasCommand = <CanvasCommand>{ id: 'test-command-id', commandArgs: {}, executeImmediately: true };
  //   stateService.activeCommand$ = of(dummyCanvasCommand);
  //
  //   component.activeCommand = null;
  //   component.activeCommandId = null;
  //
  //   spyOn(component, 'streamActiveCanvasCommand');
  //
  //   component.ngOnInit();
  //   fixture.detectChanges();
  //
  //   expect(component.streamActiveCanvasCommand).toHaveBeenCalled();
  // });

  // it('streamActiveCanvasCommand emit should set the activeCommand on the component when executeImmediately', fakeAsync(() => {
  //   const dummyCanvasCommand = <CanvasCommand>{ id: 'test-command-id', commandArgs: {}, executeImmediately: true };
  //   component.activeCommand$ = of(dummyCanvasCommand);
  //
  //   component.activeCommand = null;
  //   component.activeCommandId = null;
  //
  //   component.streamActiveCanvasCommand();
  //   fixture.detectChanges();
  //
  //   flush();
  //
  //   expect(component.activeCommand).toEqual(dummyCanvasCommand);
  //   expect(component.activeCommandId).toEqual(dummyCanvasCommand.id);
  // }));

  // it('streamActiveCanvasCommand emit should NOT set the activeCommand on the component when NOT executeImmediately', fakeAsync(() => {
  //   const dummyCanvasCommand = <CanvasCommand>{ id: 'test-command-id', commandArgs: {}, executeImmediately: false };
  //   component.activeCommand$ = of(dummyCanvasCommand);
  //
  //   component.activeCommand = null;
  //   component.activeCommandId = null;
  //
  //   component.streamActiveCanvasCommand();
  //   fixture.detectChanges();
  //
  //   flush();
  //
  //   expect(component.activeCommand).toEqual(null);
  //   expect(component.activeCommandId).toEqual(null);
  // }));

  // it('should set activeAnnotations with data from drawingAnnotations$ on ngOnInit', () => {
  //   const stateService = TestBed.inject(StateService);
  //
  //   component.ngOnInit();
  //   fixture.detectChanges();
  //
  //   stateService.drawingAnnotations$ = of([{ key1: 'value1' }]);
  //   component.ngOnInit();
  //
  //   fixture.detectChanges();
  //   expect(component.activeAnnotations[0].key1).toBe('value1');
  // });
  // it('should set annotationGroups to the groups in state', () => {
  //   expect(component.annotationGroups).toEqual([<any>{ id: '2343' }]);
  // });

  // it('should set isNoDrawing to true, if selectedDrawing is not a digital drawing', () => {
  //   const stateService = TestBed.inject(StateService);
  //
  //   const newDrawing = <any>{
  //     id: 'mockDrawingId2',
  //     name: 'No drawing',
  //     isDigitalDrawing: false,
  //   };
  //
  //   stateService.selectedDrawing$ = of(newDrawing);
  //
  //   // Now create component
  //   fixture = TestBed.createComponent(GraphicalTakeoffComponent);
  //   component = fixture.componentInstance;
  //   component.isNoDrawing = false;
  //   fixture.detectChanges();
  //
  //   expect(component.isNoDrawing).toBe(false);
  // });
  //
  // it('should set isNoDrawing to false, if selectedDrawing is a digital drawing', () => {
  //   const stateService = TestBed.inject(StateService);
  //
  //   const newDrawing = <any>{
  //     id: 'mockDrawingId2',
  //     name: 'other Drawing',
  //     isDigitalDrawing: true,
  //   };
  //
  //   stateService.selectedDrawing$ = of(newDrawing);
  //
  //   // Now create component
  //   fixture = TestBed.createComponent(GraphicalTakeoffComponent);
  //   component = fixture.componentInstance;
  //   component.isNoDrawing = true;
  //   fixture.detectChanges();
  //
  //   expect(component.isNoDrawing).toBe(true);
  // });

});

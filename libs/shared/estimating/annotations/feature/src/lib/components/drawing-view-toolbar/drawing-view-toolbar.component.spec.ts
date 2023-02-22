import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ToolbarComponent, ToolsService } from '@hcworkspace/shared/canvas-framework/feature';
import { CanvasCommand, COMMAND } from '@hcworkspace/shared/canvas-framework/model';
import { ActiveCanvasService, MODES } from '@hcworkspace/shared/canvas-framework/util';
import { DrawingRotationComponent } from '@hcworkspace/shared/estimating/drawings/feature';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { MockComponent, MockModule, MockService } from 'ng-mocks';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { BehaviorSubject, EMPTY, of } from 'rxjs';
import { StateService } from '../../../../../../graphical-takeoff/feature/src/lib/application-services/state.service';

import { DrawingViewToolbarComponent } from './drawing-view-toolbar.component';

describe('DrawingViewToolbarComponent', () => {
  let component: DrawingViewToolbarComponent;
  let fixture: ComponentFixture<DrawingViewToolbarComponent>;
  let activeCanvasService: ActiveCanvasService;
  let stateService: StateService;

  beforeEach(async () => {
    activeCanvasService = MockService(ActiveCanvasService, {
      annotationMode: new BehaviorSubject(MODES.select),
      activeTool$: new BehaviorSubject(''),
      polarMode$: EMPTY,
      isCrossHairEnabled$: EMPTY,
      toggleAnnotations$: EMPTY,
      pointText$: EMPTY,
      takeoffEditingDisabled$: EMPTY,
    });
    spyOnAllFunctions(activeCanvasService);

    stateService = MockService(StateService, {
      featureFlagData$: of({} as FeatureToggleData),
      enableDetachedWindowSelect$: of(true),
    });
    spyOnAllFunctions(stateService);

    await TestBed.configureTestingModule({
      imports: [FeatureToggleModule, TranslocoTestingModule, MockModule(AngularSvgIconModule)],
      declarations: [
        DrawingViewToolbarComponent,
        MockComponent(ToolbarComponent),
        MockComponent(DrawingRotationComponent),
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: ActiveCanvasService, useValue: activeCanvasService },
        { provide: ToolsService, useValue: MockService(ToolsService) },
        { provide: StateService, useValue: stateService },
      ],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(DrawingViewToolbarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  describe('constructor', () => {
    it('should get the navigationTools and set featureFlagData$', () => {
      const toolsService = TestBed.inject(ToolsService);
      const navigationToolsSpy = spyOn(toolsService, 'getNavigationTools').and.returnValue([
        { name: 'test' } as CanvasCommand,
      ]);

      createComponent();

      const featureFlagData: any = [];
      component.featureFlagData$.subscribe((result) => featureFlagData.push(result));

      expect(featureFlagData[0]).toEqual({});
      expect(navigationToolsSpy).toHaveBeenCalled();
      expect(component.navigationTools).toEqual([{ name: 'test' } as CanvasCommand]);
    });
  });

  describe('OnInit', () => {
    const mockTools = [
      { id: 'canvasToolPan' },
      { id: 'canvasToolZoomIn' },
      { id: 'canvasToolZoomOut' },
      { id: 'test' },
    ] as CanvasCommand[];

    it('should update the navigationTools which will contain pan, zoom-in and zoom-out functionality for drawing compare ', () => {
      const toolsService = TestBed.inject(ToolsService);
      spyOn(toolsService, 'getNavigationTools').and.returnValue(mockTools);

      createComponent();

      component.isInDrawingCompareMode = true;

      component.ngOnInit();

      expect(component.navigationTools.length).toEqual(3);
    });

    it('should contain all the navigationTools when not in drawing compare mode ', () => {
      const toolsService = TestBed.inject(ToolsService);
      spyOn(toolsService, 'getNavigationTools').and.returnValue(mockTools);

      createComponent();

      component.isInDrawingCompareMode = false;

      component.ngOnInit();

      expect(component.navigationTools.length).toEqual(4);
    });

    it('should not show select mode when enableDetachedWindowSelectMode feature flag is false ', () => {
      stateService.enableDetachedWindowSelect$ = of(false);

      const tools = [{ id: 'canvasToolSelect' }, { id: 'test' }] as CanvasCommand[];
      const toolsService = TestBed.inject(ToolsService);
      spyOn(toolsService, 'getNavigationTools').and.returnValue(tools);

      createComponent();

      component.detachedMode = true;
      component.ngOnInit();

      expect(component.navigationTools.length).toEqual(1);
    });

    it('should set tool state value depending on active annotation mode (select)', () => {
      const selectTool = { tool: { name: MODES.select }, command: COMMAND.toggleMode } as CanvasCommand;
      const panTool = { tool: { name: MODES.pan }, command: COMMAND.toggleMode } as CanvasCommand;
      const annotationTool = { tool: { name: 'annotations' }, command: COMMAND.toggleMode } as CanvasCommand;
      const navigationTools = [selectTool, panTool, annotationTool];

      const toolsService = TestBed.inject(ToolsService);
      spyOn(toolsService, 'getNavigationTools').and.returnValue(navigationTools);

      createComponent();

      component.ngOnInit();

      activeCanvasService.annotationMode.next(MODES.select);

      expect(selectTool.state).toBeTruthy();
      expect(panTool.state).toBeFalsy();
      expect(annotationTool.state).toBeFalsy();
    });

    it('should set tool state value depending on active annotation mode (pan)', () => {
      const selectTool = { tool: { name: MODES.select }, command: COMMAND.toggleMode } as CanvasCommand;
      const panTool = { tool: { name: MODES.pan }, command: COMMAND.toggleMode } as CanvasCommand;
      const annotationTool = { tool: { name: 'annotations' }, command: COMMAND.toggleMode } as CanvasCommand;
      const navigationTools = [selectTool, panTool, annotationTool];

      const toolsService = TestBed.inject(ToolsService);
      spyOn(toolsService, 'getNavigationTools').and.returnValue(navigationTools);

      createComponent();

      component.ngOnInit();
      activeCanvasService.annotationMode.next(MODES.pan);

      expect(selectTool.state).toBeFalsy();
      expect(panTool.state).toBeTruthy();
      expect(annotationTool.state).toBeFalsy();
    });
  });

  describe('onToolSelected', () => {
    it('should emit toolSelected', () => {
      createComponent();

      const emitSpy = spyOn(component.toolSelected, 'emit');

      component.onToolSelected('test');

      expect(emitSpy).toHaveBeenCalledWith('test');
    });
  });

  describe('onRotationChanged', () => {
    it('should emit rotation Changed event', () => {
      createComponent();

      const emitSpy = spyOn(component.rotationChangedEvent, 'emit');

      component.onRotationChanged('test');

      expect(emitSpy).toHaveBeenCalledWith('test');
    });
  });

  describe('disabled', () => {
    beforeEach(() => {
      createComponent();
    });

    it('should include the class toolbar-disabled if disabled is true', () => {
      component.disabled = true;

      fixture.detectChanges();

      const sideBarDiv = fixture.debugElement.query(By.css('.side-bar'));

      expect(sideBarDiv.classes['toolbar-disabled']).toEqual(true);
    });

    it('should not include the class vertical if stackVertical is false', () => {
      component.disabled = false;

      fixture.detectChanges();

      const sideBarDiv = fixture.debugElement.query(By.css('.side-bar'));

      expect(sideBarDiv.classes['toolbar-disabled']).toBeUndefined();
    });
  });

  describe('feature flag for views button', () => {
    beforeEach(() => {
      createComponent();
    });

    it('should not show the views button if TruEst_LC_PinnedViews is false', () => {
      component.featureFlagData$ = of({ TruEst_LC_PinnedViews: false } as FeatureToggleData);

      fixture.detectChanges();

      const filterButton = fixture.debugElement.query(By.css('#views'));

      expect(filterButton).toBeNull();
    });

    it('should show the filter button if TruEst_LC_PinnedViews is true', () => {
      component.featureFlagData$ = of({ TruEst_LC_PinnedViews: true } as FeatureToggleData);

      fixture.detectChanges();

      const filterButton = fixture.debugElement.query(By.css('#views'));

      expect(filterButton).not.toBeUndefined();
    });
  });

  describe('onViewsSelected', () => {
    it('should toggle the viewsActive state and emit a viewsSelected event and set filterActive to false', () => {
      createComponent();

      const emitSpy = spyOn(component.viewsSelected, 'emit');

      component.drawingsActive = true;
      component.filterActive = true;
      component.viewsActive = true;

      component.onViewsSelected();

      expect(component.drawingsActive).toBe(false);
      expect(component.filterActive).toBe(false);
      expect(component.viewsActive).toBe(false);
      expect(emitSpy).toHaveBeenCalledWith(false);
    });
  });

  describe('onFilterSelected', () => {
    it('should toggle the filterActive state and emit a filterSelected event and set viewsActive to false', () => {
      createComponent();

      const emitSpy = spyOn(component.filterSelected, 'emit');

      component.drawingsActive = true;
      component.filterActive = true;
      component.viewsActive = true;

      component.onFilterSelected();

      expect(component.drawingsActive).toBe(false);
      expect(component.filterActive).toBe(false);
      expect(component.viewsActive).toBe(false);
      expect(emitSpy).toHaveBeenCalledWith(false);
    });
  });

  describe('onDrawingsSelected', () => {
    it('should toggle the drawingsActive state and emit a drawingsSelected event and set drawingsActive to false', () => {
      createComponent();

      const emitSpy = spyOn(component.drawingsSelected, 'emit');

      component.drawingsActive = true;
      component.filterActive = true;
      component.viewsActive = true;

      component.onDrawingsSelected();

      expect(component.drawingsActive).toBe(false);
      expect(component.filterActive).toBe(false);
      expect(component.viewsActive).toBe(false);
      expect(emitSpy).toHaveBeenCalledWith(false);
    });
  });

  describe('deselectFiltersAndViews', () => {
    it('should deselect both the filter and view button', () => {
      createComponent();

      component.drawingsActive = true;
      component.filterActive = true;
      component.viewsActive = true;

      component.deselectFiltersAndViews();

      expect(component.drawingsActive).toBe(false);
      expect(component.filterActive).toBe(false);
      expect(component.viewsActive).toBe(false);
    });
  });

  describe('Toolbar position', () => {
    [
      { position: 'center', expectedCssClass: 'vertical-center' },
      { position: 'top', expectedCssClass: 'vertical-top' },
    ].forEach((testCase) => {
      it(`should apply the ${testCase.expectedCssClass} class when toolbar position is set to ${testCase.position}`, () => {
        createComponent();

        fixture.componentInstance.toolbarPosition = testCase.position;
        fixture.detectChanges();

        const toolbar = fixture.debugElement.query(By.css('.side-bar'));
        expect(toolbar.classes[testCase.expectedCssClass]).toBeTruthy();
      });
    });
  });
});

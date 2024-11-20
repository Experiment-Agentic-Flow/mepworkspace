import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DrawingRotationComponent } from '@hcworkspace/shared/estimating/drawings/feature';
import { SharedGraphicalTakeoffFacade } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { COMMAND, CanvasCommand, MODES } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { MockComponent, MockModule, MockService } from 'ng-mocks';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { ToolsService } from '../../services/tools.service';
import { CanvasToolbarComponent } from '../canvas-toolbar/canvas-toolbar.component';
import { CanvasNavigationToolbarComponent } from './canvas-navigation-toolbar.component';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';

describe('CanvasNavigationToolbarComponent', () => {
  let component: CanvasNavigationToolbarComponent;
  let fixture: ComponentFixture<CanvasNavigationToolbarComponent>;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;
  let toolsService: ToolsService;

  let getNavigationToolsSpy;

  beforeEach(async () => {
    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
      get canvasMode() {
        return signal(MODES.select);
      },
    });
    spyOnAllFunctions(sharedGraphicalTakeoffFacade);

    toolsService = MockService(ToolsService);
    getNavigationToolsSpy = jest.spyOn(toolsService, 'getNavigationTools').mockReturnValue([]);

    await TestBed.configureTestingModule({
      imports: [
        FeatureToggleModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        MockModule(AngularSvgIconModule.forRoot()),
      ],
      declarations: [
        CanvasNavigationToolbarComponent,
        MockComponent(CanvasToolbarComponent),
        MockComponent(DrawingRotationComponent),
      ],
      providers: [
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
        { provide: ToolsService, useValue: toolsService },
      ],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(CanvasNavigationToolbarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  describe('constructor', () => {
    it('should get the navigationTools and set featureFlagData$', () => {
      getNavigationToolsSpy.mockReturnValue([{ name: 'test' } as CanvasCommand]);

      createComponent();

      expect(getNavigationToolsSpy).toHaveBeenCalled();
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
      getNavigationToolsSpy.mockReturnValue(mockTools);

      createComponent();

      component.isInDrawingCompareMode = true;

      component.ngOnInit();

      expect(component.navigationTools.length).toEqual(3);
    });

    it('should contain all the navigationTools when not in drawing compare mode ', () => {
      getNavigationToolsSpy.mockReturnValue(mockTools);

      createComponent();

      component.isInDrawingCompareMode = false;

      component.ngOnInit();

      expect(component.navigationTools.length).toEqual(4);
    });

    it('should set tool state value depending on canvas mode (select)', () => {
      const selectTool = { commandArgs: MODES.select, command: COMMAND.toggleMode } as CanvasCommand;
      const panTool = { commandArgs: MODES.pan, command: COMMAND.toggleMode } as CanvasCommand;
      const annotationTool = { commandArgs: 'annotations', command: COMMAND.toggleMode } as CanvasCommand;
      const navigationTools = [selectTool, panTool, annotationTool];

      getNavigationToolsSpy.mockReturnValue(navigationTools);

      createComponent();

      expect(selectTool.state).toBeTruthy();
      expect(panTool.state).toBeFalsy();
      expect(annotationTool.state).toBeFalsy();
    });

    it('should set tool state value depending on active annotation mode (pan)', () => {
      const selectTool = { commandArgs: MODES.select, command: COMMAND.toggleMode } as CanvasCommand;
      const panTool = { commandArgs: MODES.pan, command: COMMAND.toggleMode } as CanvasCommand;
      const annotationTool = { commandArgs: 'annotations', command: COMMAND.toggleMode } as CanvasCommand;
      const navigationTools = [selectTool, panTool, annotationTool];

      getNavigationToolsSpy.mockReturnValue(navigationTools);

      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasMode').mockImplementation(signal<MODES>(MODES.pan));

      createComponent();

      expect(selectTool.state).toBeFalsy();
      expect(panTool.state).toBeTruthy();
      expect(annotationTool.state).toBeFalsy();
    });
  });

  describe('onToolSelected', () => {
    it('should emit toolSelected', () => {
      createComponent();

      const emitSpy = jest.spyOn(component.toolSelected, 'emit');

      component.onToolSelected('test');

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

  describe('onViewsSelected', () => {
    it('should toggle the viewsActive state and emit a viewsSelected event and set filterActive to false', () => {
      createComponent();

      const emitSpy = jest.spyOn(component.viewsSelected, 'emit');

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

      const emitSpy = jest.spyOn(component.filterSelected, 'emit');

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

      const emitSpy = jest.spyOn(component.drawingsSelected, 'emit');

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
});

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ToolbarComponent, ToolsService } from '@hcworkspace/shared/canvas-framework/feature';
import { CanvasCommand } from '@hcworkspace/shared/canvas-framework/model';
import { DrawingRotationComponent } from '@hcworkspace/shared/drawings/feature';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { of } from 'rxjs';
import { StateService } from '../../application-services/state.service';

import { DrawingViewToolbarComponent } from './drawing-view-toolbar.component';

describe('DrawingViewToolbarComponent', () => {
  let component: DrawingViewToolbarComponent;
  let fixture: ComponentFixture<DrawingViewToolbarComponent>;
  let stateService: StateService;

  beforeEach(async () => {
    stateService = MockService(StateService);
    spyOnAllFunctions(stateService);
    stateService.featureFlagData$ = of({ TruEst_LC_Filters: true } as FeatureToggleData);
    stateService.enableDetachedWindowSelect$ = of(true);

    await TestBed.configureTestingModule({
      imports: [FeatureToggleModule, TranslocoTestingModule],
      declarations: [
        DrawingViewToolbarComponent,
        MockComponent(ToolbarComponent),
        MockComponent(DrawingRotationComponent),
      ],
      providers: [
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

      expect(featureFlagData[0]).toEqual({ TruEst_LC_Filters: true });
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

  describe('feature flag for filter button', () => {
    beforeEach(() => {
      createComponent();
    });

    it('should not show the filter button if TruEst_LC_Filters is false', () => {
      component.featureFlagData$ = of({ TruEst_LC_Filters: false } as FeatureToggleData);

      fixture.detectChanges();

      const filterButton = fixture.debugElement.query(By.css('#filterAnnotations'));

      expect(filterButton).toBeNull();
    });

    it('should show the filter button if TruEst_LC_Filters is true', () => {
      component.featureFlagData$ = of({ TruEst_LC_Filters: true } as FeatureToggleData);

      fixture.detectChanges();

      const filterButton = fixture.debugElement.query(By.css('#filterAnnotations'));

      expect(filterButton).not.toBeUndefined();
    });
  });

  describe('feature flag for views button', () => {
    beforeEach(() => {
      createComponent();
    });

    it('should not show the views button if TruEst_LC_PinnedViews is false', () => {
      component.featureFlagData$ = of({ TruEst_LC_Filters: false } as FeatureToggleData);

      fixture.detectChanges();

      const filterButton = fixture.debugElement.query(By.css('#views'));

      expect(filterButton).toBeNull();
    });

    it('should show the filter button if TruEst_LC_Filters is true', () => {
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
      component.filterActive = true;
      component.viewsActive = true;

      component.onViewsSelected();

      expect(component.filterActive).toBe(false);
      expect(component.viewsActive).toBe(false);
      expect(emitSpy).toHaveBeenCalledWith(false);
    });
  });

  describe('onFilterSelected', () => {
    it('should toggle the filterActive state and emit a filterSelected event and set viewsActive to false', () => {
      createComponent();

      const emitSpy = spyOn(component.filterSelected, 'emit');
      component.filterActive = true;
      component.viewsActive = true;

      component.onFilterSelected();

      expect(component.filterActive).toBe(false);
      expect(component.viewsActive).toBe(false);
      expect(emitSpy).toHaveBeenCalledWith(false);
    });
  });

  describe('deselectFiltersAndViews', () => {
    it('should deselect both the filter and view button', () => {
      createComponent();

      component.filterActive = true;
      component.viewsActive = true;

      component.deselectFiltersAndViews();

      expect(component.filterActive).toBe(false);
      expect(component.viewsActive).toBe(false);
    });
  });
});

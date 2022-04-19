import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ToolbarComponent, ToolsService } from '@hcworkspace/shared/canvas-framework/feature';
import { DrawingRotationComponent } from '@hcworkspace/shared/drawings/feature';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { of } from 'rxjs';
import { StateService } from '../../application-services/state.service';

import { DrawingViewToolbarComponent } from './drawing-view-toolbar.component';

describe('DrawingViewToolbarComponent', () => {
  let component: DrawingViewToolbarComponent;
  let fixture: ComponentFixture<DrawingViewToolbarComponent>;

  const stateServiceStub = {
    featureFlagData$: of([
       {TruEst_LC_Filters: true}
    ])
  }  
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        FeatureToggleModule, 
        TranslocoTestingModule
      ],
      declarations: [ 
        DrawingViewToolbarComponent, 
        MockComponent(ToolbarComponent),
        MockComponent(DrawingRotationComponent)       
      ],
      providers: [
        { provide: ToolsService, useValue: MockService(ToolsService) },
        { provide: StateService, useValue: stateServiceStub },
      ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DrawingViewToolbarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
  
  describe('constructor', () => {
    it('should get the navigationTools and set featureFlagData$', () => {
      const toolsService = TestBed.inject(ToolsService);
      const navigationToolsSpy = spyOn(toolsService, 'getNavigationTools').and.returnValue(<any>[{test:"test"}]);

      const fixture = TestBed.createComponent(DrawingViewToolbarComponent);
      const component = fixture.componentInstance;

      const featureFlagData: any = [];
      component.featureFlagData$.subscribe(result => featureFlagData.push(result));

      expect(featureFlagData[0]).toEqual([{TruEst_LC_Filters: true}]);
      expect(navigationToolsSpy).toHaveBeenCalled();
      expect(component.navigationTools).toEqual(<any>[{test:"test"}]);
    });
  });

  describe('OnInit', () => {
    const mockTools = [{"id":"canvasToolPan"},{"id":"canvasToolZoomIn"},{"id":"canvasToolZoomOut"},{"id":"test"}];

    it('should update the navigationTools which will contain pan, zoom-in and zoom-out functionality for drawing compare ', () => {
      const toolsService = TestBed.inject(ToolsService);
      spyOn(toolsService, 'getNavigationTools').and.returnValue(<any>mockTools);
      const fixture = TestBed.createComponent(DrawingViewToolbarComponent);
      const component = fixture.componentInstance;
      component.isInDrawingCompareMode = true;

      component.ngOnInit();

      expect(component.navigationTools.length).toEqual(3);
    });

    it('should contain all the navigationTools when not in drawing compare mode ', () => {
      const toolsService = TestBed.inject(ToolsService);
      spyOn(toolsService, 'getNavigationTools').and.returnValue(<any>mockTools);
      const fixture = TestBed.createComponent(DrawingViewToolbarComponent);
      const component = fixture.componentInstance;
      component.isInDrawingCompareMode = false;

      component.ngOnInit();

      expect(component.navigationTools.length).toEqual(4);
    });
    it('should not show select mode when detachedMode is true ', () => {
      const tools = [{id: 'canvasToolSelect'}, {id: 'test'}] 
      const toolsService = TestBed.inject(ToolsService);
      spyOn(toolsService, 'getNavigationTools').and.returnValue(<any>tools);
      const fixture = TestBed.createComponent(DrawingViewToolbarComponent);
      const component = fixture.componentInstance;
      component.detachedMode = true;
      component.ngOnInit();

      expect(component.navigationTools.length).toEqual(1);
    });
  });

  describe('onToolSelected', () => {
    it('should emit toolSelected', () => {
      const emitSpy = spyOn(component.toolSelected, 'emit');

      component.onToolSelected("test");
      
      expect(emitSpy).toHaveBeenCalledWith("test");
    });
  });

  describe('onRotationChanged', () => {
    it('should emit rotation Changed event', () => {
      const emitSpy = spyOn(component.rotationChangedEvent, 'emit');

      component.onRotationChanged("test");
      
      expect(emitSpy).toHaveBeenCalledWith("test");
    });
  });

  describe('disabled', () => {
    it('should include the class toolbar-disabled if disabled is true', ()=>{
      component.disabled = true;

      fixture.detectChanges();

      const sideBarDiv = fixture.debugElement.query(By.css(".side-bar"))
      
      expect(sideBarDiv.classes["toolbar-disabled"]).toEqual(true);
    })

    it('should not include the class vertical if stackVertical is false', ()=>{
      component.disabled = false;

      fixture.detectChanges();

      const sideBarDiv = fixture.debugElement.query(By.css(".side-bar"))
      
      expect(sideBarDiv.classes["toolbar-disabled"]).toBeUndefined();
    })
  });

  describe('feature flag for filter button', () => {
    it('should not show the filter button if TruEst_LC_Filters is false', ()=>{      
      component.featureFlagData$ =  of(<any>[{TruEst_LC_Filters: false}])

      fixture.detectChanges();

      const filterButton = fixture.debugElement.query(By.css("#filterAnnotations"))
      
      expect(filterButton).toBeNull();
    })

    it('should show the filter button if TruEst_LC_Filters is true', ()=>{      
      component.featureFlagData$ =  of(<any>[{TruEst_LC_Filters: true}])

      fixture.detectChanges();

      const filterButton = fixture.debugElement.query(By.css("#filterAnnotations"));
      
      expect(filterButton).not.toBeUndefined();
    })
  });

  describe('feature flag for views button', () => {
    it('should not show the views button if TruEst_LC_PinnedViews is false', ()=>{      
      component.featureFlagData$ =  of(<any>[{TruEst_LC_Filters: false}])

      fixture.detectChanges();

      const filterButton = fixture.debugElement.query(By.css("#views"));
      
      expect(filterButton).toBeNull();
    })

    it('should show the filter button if TruEst_LC_Filters is true', ()=>{      
      component.featureFlagData$ =  of(<any>[{TruEst_LC_PinnedViews: true}]);

      fixture.detectChanges();

      const filterButton = fixture.debugElement.query(By.css("#views"));
      
      expect(filterButton).not.toBeUndefined();
    })
  });

  describe('onViewsSelected', () => {
    it('should toggle the viewsActive state and emit a viewsSelected event and set filterActive to false', () => {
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
      const emitSpy = spyOn(component.filterSelected, 'emit');
      component.filterActive = true;
      component.viewsActive = true;

      component.onFilterSelected();
      
      expect(component.filterActive).toBe(false);
      expect(component.viewsActive).toBe(false);
      expect(emitSpy).toHaveBeenCalledWith(false);
    });
  });

  describe('onFilterSelected', () => {
    it('should toggle the filterActive state and emit a filterSelected event and set viewsActive to false', () => {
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
      component.filterActive = true;
      component.viewsActive = true;

      component.deselectFiltersAndViews();
      
      expect(component.filterActive).toBe(false);
      expect(component.viewsActive).toBe(false);
    });
  });

});

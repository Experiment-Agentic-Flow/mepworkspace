import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { SharedGraphicalTakeoffFacade } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { AnnotationButtonsPanelComponent } from './annotation-buttons-panel.component';

describe('AnnotationButtonsPanelComponent', () => {
  let component: AnnotationButtonsPanelComponent;
  let fixture: ComponentFixture<AnnotationButtonsPanelComponent>;
  let annotationsApi: AnnotationsApi;
  let drawingsApi: DrawingsApi;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;

  beforeEach(async () => {
    annotationsApi = MockService(AnnotationsApi);
    drawingsApi = MockService(DrawingsApi, {
      allActiveDrawings$: of([]),
    });
    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade);

    await TestBed.configureTestingModule({
      declarations: [AnnotationButtonsPanelComponent],
      providers: [
        { provide: AnnotationsApi, useValue: annotationsApi },
        { provide: DrawingsApi, useValue: drawingsApi },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AnnotationButtonsPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have default buttons', () => {
    expect(component.buttonsList.length).toBeGreaterThan(0);
  });

  it('should show panel at specified position', () => {
    const position = { x: 200, y: 300 };
    component.showPanel(position);
    expect(component.displayButtonPanel).toBeTrue();
    expect(component.buttonPanelPosition.left).toBe('200px');
    expect(component.buttonPanelPosition.top).toBe('300px');
  });

  it('should hide panel', () => {
    component.displayButtonPanel = true;
    component.hidePanel();
    expect(component.displayButtonPanel).toBeFalse();
  });

  it('should hide panel after executing an action', () => {
    component.displayButtonPanel = true;
    component.executeAction('annotate');
    expect(component.displayButtonPanel).toBeFalse();
  });
});

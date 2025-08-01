import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { SharedGraphicalTakeoffFacade } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { SelectionRectangleButtonsComponent } from './selection-rectangle-buttons.component';

describe('SelectionRectangleButtonsComponent', () => {
  let component: SelectionRectangleButtonsComponent;
  let fixture: ComponentFixture<SelectionRectangleButtonsComponent>;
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
      declarations: [SelectionRectangleButtonsComponent],
      providers: [
        { provide: AnnotationsApi, useValue: annotationsApi },
        { provide: DrawingsApi, useValue: drawingsApi },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SelectionRectangleButtonsComponent);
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
    const annotation = {
      lineCoords: {
        tr: { x: 300 },
        tl: { x: 200 },
        bl: { x: 200, y: 300 }
      }
    };
    component.showPanel(annotation);
    expect(component.displayButtonPanel).toBeTrue();
  });
});

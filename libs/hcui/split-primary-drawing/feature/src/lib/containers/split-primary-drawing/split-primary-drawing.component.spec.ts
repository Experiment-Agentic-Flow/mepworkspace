import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SplitPrimaryDrawingComponent } from './split-primary-drawing.component';
import { SplitPrimaryDrawingFacade } from '@hcworkspace/hcui/split-primary-drawing/data-access';
import { DrawingCanvasSnackbarService } from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import { PrimaryDrawingStateService } from '../../application-services/primary-drawing-state.service';
import { ActiveCanvasService } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { MockService } from 'ng-mocks';

fdescribe('SplitPrimaryDrawingComponent', () => {
  let splitPrimaryDrawingFacade: SplitPrimaryDrawingFacade;
  let drawingCanvasSnackbarService: DrawingCanvasSnackbarService;
  let primaryDrawingStateService: PrimaryDrawingStateService;
  let activeCanvasService: ActiveCanvasService;
  let component: SplitPrimaryDrawingComponent;
  let fixture: ComponentFixture<SplitPrimaryDrawingComponent>;

  beforeEach(() => {
    splitPrimaryDrawingFacade = MockService(SplitPrimaryDrawingFacade);
    spyOnAllFunctions(splitPrimaryDrawingFacade);

    drawingCanvasSnackbarService = MockService(DrawingCanvasSnackbarService);
    spyOnAllFunctions(drawingCanvasSnackbarService);

    primaryDrawingStateService = MockService(PrimaryDrawingStateService);
    spyOnAllFunctions(primaryDrawingStateService);

    activeCanvasService = MockService(ActiveCanvasService);
    spyOnAllFunctions(activeCanvasService);

    TestBed.configureTestingModule({
      declarations: [SplitPrimaryDrawingComponent],
      providers: [
        { provide: SplitPrimaryDrawingFacade, useValue: splitPrimaryDrawingFacade },
        { provide: DrawingCanvasSnackbarService, useValue: drawingCanvasSnackbarService },
        { provide: PrimaryDrawingStateService, useValue: primaryDrawingStateService },
        { provide: ActiveCanvasService, useValue: activeCanvasService },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SplitPrimaryDrawingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

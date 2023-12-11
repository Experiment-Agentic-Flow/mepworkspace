import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  PRIMARY_APPLICATION_WINDOW_NAME,
  SplitPrimaryDrawingFacade,
} from '@hcworkspace/hcui/split-primary-drawing/data-access';
import { MockService } from 'ng-mocks';
import {  of } from 'rxjs';
import { SplitPrimaryDrawingComponent } from './split-primary-drawing.component';
import { DrawingCanvasSnackbarService } from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import { PrimaryDrawingStateService } from '../../application-services/primary-drawing-state.service';
import { ActiveCanvasService } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';

describe('SplitPrimaryDrawingComponent', () => {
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
  
  function initComponent() {
    fixture = TestBed.createComponent(SplitPrimaryDrawingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    initComponent();

    expect(component).toBeTruthy();
    expect(splitPrimaryDrawingFacade.setIsPrimaryDrawingDetached).toHaveBeenCalled();
  });

  describe('constructor', () => {
    it('should call window.self.close when isPrimaryDrawingDetached$ emits false', () => {
      splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ = of(false);
      const windowCloseSpy = spyOn(window.self, 'close').and.returnValue(null);
      const windowFocusSpy = jasmine.createSpyObj('Window', ['focus']);
      spyOn(window, 'open').and.returnValue(windowFocusSpy);

      initComponent();

      expect(windowCloseSpy).toHaveBeenCalled();
      expect(window.open).toHaveBeenCalledWith('', PRIMARY_APPLICATION_WINDOW_NAME);
    });

    it('should not call window.self.close when isPrimaryDrawingDetached$ emits true', () => {
      splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ = of(true);
      let windowCloseSpy = spyOn(window.self, 'close').and.returnValue(null);

      initComponent();

      expect(windowCloseSpy).not.toHaveBeenCalled();
    });
  });

  describe('beforeUnloadHandler', () => {
    it('should call primaryDrawingFacade.combinePrimaryDrawing', () => {
      initComponent();

      component.beforeUnloadHandler();

      expect(splitPrimaryDrawingFacade.combinePrimaryDrawing).toHaveBeenCalled();
    });
  });
});

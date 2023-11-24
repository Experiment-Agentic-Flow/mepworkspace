import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SplitPrimaryDrawingFacade } from '@hcworkspace/hcui/split-primary-drawing/data-access';
import { MainGraphicalTakeoffComponent } from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import { MockComponent, MockService } from 'ng-mocks';
import { Subject, of } from 'rxjs';
import { SplitPrimaryDrawingComponent } from './split-primary-drawing.component';

describe('SplitPrimaryDrawingComponent', () => {
  let component: SplitPrimaryDrawingComponent;
  let fixture: ComponentFixture<SplitPrimaryDrawingComponent>;
  let primaryDrawingFacade: SplitPrimaryDrawingFacade;

  beforeEach(() => {
    primaryDrawingFacade = MockService(SplitPrimaryDrawingFacade, {
      isPrimaryDrawingDetached$: new Subject<boolean>(),
    });
    spyOnAllFunctions(primaryDrawingFacade);

    TestBed.configureTestingModule({
      declarations: [SplitPrimaryDrawingComponent, MockComponent(MainGraphicalTakeoffComponent)],
      providers: [{ provide: SplitPrimaryDrawingFacade, useFactory: () => primaryDrawingFacade }],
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
    expect(primaryDrawingFacade.setIsPrimaryDrawingDetached).toHaveBeenCalled();
  });

  describe('constructor', () => {
    it('should call window.self.close when isPrimaryDrawingDetached$ emits false', () => {
      primaryDrawingFacade.isPrimaryDrawingDetached$ = of(false);
      let windowCloseSpy = spyOn(window.self, 'close').and.returnValue(null);

      initComponent();

      expect(windowCloseSpy).toHaveBeenCalled();
    });

    it('should not call window.self.close when isPrimaryDrawingDetached$ emits true', () => {
      primaryDrawingFacade.isPrimaryDrawingDetached$ = of(true);
      let windowCloseSpy = spyOn(window.self, 'close').and.returnValue(null);

      initComponent();

      expect(windowCloseSpy).not.toHaveBeenCalled();
    });
  });

  describe('beforeUnloadHandler', () => {
    it('should call primaryDrawingFacade.combinePrimaryDrawing', () => {
      initComponent();

      component.beforeUnloadHandler();

      expect(primaryDrawingFacade.combinePrimaryDrawing).toHaveBeenCalled();
    });
  });
});

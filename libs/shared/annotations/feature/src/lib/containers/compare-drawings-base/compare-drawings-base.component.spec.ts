import { ComponentFixture, fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { NavigationFacade } from '@hcworkspace/shared/navigation/data-access';
import { MockComponent, MockService } from 'ng-mocks';
import { CompareDrawingsToolbarComponent } from '../../components/compare-drawings-toolbar/compare-drawings-toolbar.component';
import { CanvasManager } from '@hcworkspace/shared/canvas-framework/util';
import { CompareDrawingsBaseComponent } from './compare-drawings-base.component';
import { AutoAlignCompleteToastComponent } from '../../components/auto-align-complete-toast/auto-align-complete-toast.component';
import { CanvasComponent } from '@hcworkspace/shared/canvas-framework/feature';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';

describe('CompareDrawingsBaseComponent', () => {
  let component: CompareDrawingsBaseComponent;
  let fixture: ComponentFixture<CompareDrawingsBaseComponent>;
  let navigationFacade: NavigationFacade;
  let canvasManager: CanvasManager;

  beforeEach(waitForAsync(() => {
    navigationFacade = MockService(NavigationFacade);

    canvasManager = MockService(CanvasManager);

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [ 
        CompareDrawingsBaseComponent,
        MockComponent(CompareDrawingsToolbarComponent),
        MockComponent(AutoAlignCompleteToastComponent),
        MockComponent(CanvasComponent)
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: NavigationFacade, useFactory: () => navigationFacade },
        { provide: CanvasManager, useValue: canvasManager }
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CompareDrawingsBaseComponent);
    component = fixture.componentInstance;
    component.drawingCompareConfig = <any>{  originalDrawing: { name: 'abc' },  revisedDrawing: { name: 'def' } };
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngAfterViewInit', () => {
    it('should call canvasManager.loadDrawingsForCompare()', () => {
      component.revisedImageTransformValues = {
        a: 1.451984,
        b: -0.034095,
        c: 0.035646,
        d: 1.448919,
        tx: 42.748760,
        ty: 43.631375
      };
      const loadSpy = spyOn(canvasManager, 'loadDrawingsForCompare');

      component.ngAfterViewInit();

      expect(loadSpy).toHaveBeenCalledWith(component.drawingCompareConfig, component.revisedImageTransformValues)
    });
  });

  it('should close left navigation panel', () => {
    spyOn(component,'updateSideBarSettings');
    component.ngOnInit();
    expect(component.updateSideBarSettings).toHaveBeenCalledWith(false);
  });

  it('should emit deactivate drawing compare mode event to graphical takeoff', () => {
    spyOn(component.deactivateDrawingCompareMode, 'emit');
    component.onDeactivateDrawingCompareMode();
    expect(component.deactivateDrawingCompareMode.emit).toHaveBeenCalled();
  });

  it('should open left navigation panel', () => {
    spyOn(component,'updateSideBarSettings');
    component.ngOnDestroy();
    expect(component.updateSideBarSettings).toHaveBeenCalledWith(true);
  });

  it('should update the settings for sidebar when updateSideBarSettings is called', fakeAsync(() => {
    spyOn(navigationFacade,'setIsSidebarShown');
    component.updateSideBarSettings(true);
    tick(50);
    
    expect(navigationFacade.setIsSidebarShown).toHaveBeenCalled();
  }));
});

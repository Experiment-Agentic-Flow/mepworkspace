import { ChangeDetectionStrategy, Component, ContentChildren, forwardRef, QueryList, TemplateRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { CanvasManager } from '@hcworkspace/shared/canvas-framework/util';
import { DrawingOverlay } from '@hcworkspace/shared/estimating/drawings/model';
import { MepInfographicComponent } from '@hcworkspace/shared/user-interface/mep-infographic';
import { SliderPanelComponent } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { SavedOverlaysComponent } from '../saved-overlays/saved-overlays.component';
import { DrawingCompareSidePanelComponent } from './compare-drawing-side-panel.component';
import { ExportOverlayPopupComponent } from '../export-overlay-popup/export-overlay-popup.component';

@Component({
  selector: 'mep-slider-panel',
  template: ` <ng-container>
    <ng-template
      *ngFor="let contentTemplateRef of contentTemplateRefs.toArray()"
      [ngTemplateOutlet]="contentTemplateRef"
    ></ng-template>
  </ng-container>`,
  providers: [{ provide: SliderPanelComponent, useExisting: forwardRef(() => SliderPanelMockComponent) }],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SliderPanelMockComponent extends MockComponent(SliderPanelComponent) {
  @ContentChildren(TemplateRef) contentTemplateRefs: QueryList<TemplateRef<any>>;
}

describe('DrawingCompareSidePanelComponent', () => {
  let stateServiceMock: StateService;
  let canvasManager: CanvasManager;

  beforeEach(async () => {
    canvasManager = MockService(CanvasManager);

    stateServiceMock = <any>{
      selectedEstimateId$: of('estimate-id'),
      drawingOverlays$: of([]),
      selectedDrawing: of(<any>{ id: '1234' }),
      deleteDrawingOverlay() {},
    };

    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [
        DrawingCompareSidePanelComponent,
        MockComponent(MepInfographicComponent),
        SliderPanelMockComponent,
        MockComponent(SavedOverlaysComponent),
        MockComponent(ExportOverlayPopupComponent)
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: StateService, useFactory: () => stateServiceMock },
        { provide: CanvasManager, useFactory: () => canvasManager },
      ],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(DrawingCompareSidePanelComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  it('should emit drawingComparePanelCancelled when panel is closed', () => {
    const fixture = TestBed.createComponent(DrawingCompareSidePanelComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    spyOn(component.drawingComparePanelCancelled, 'emit');
    component.onPanelClosed();

    expect(component.drawingComparePanelCancelled.emit).toHaveBeenCalled();
  });

  it('should emit compareDrawingClicked when compare drawings is clicked', () => {
    const fixture = TestBed.createComponent(DrawingCompareSidePanelComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    spyOn(component.compareDrawingClicked, 'emit');
    component.onCompareDrawingsButtonClicked();

    expect(component.compareDrawingClicked.emit).toHaveBeenCalled();
  });

  describe('Saved Overlays List', () => {
    it('should show the saved overlays list if there are overlays saved that match', () => {
      const stateService = TestBed.inject(StateService);
      stateService.drawingOverlays$ = of([{ id: '123', name: 'Test1', initialDrawingId: '5678' } as DrawingOverlay]);
      stateService.selectedDrawing$ = of(<any>{ id: '5678' });

      const fixture = TestBed.createComponent(DrawingCompareSidePanelComponent);
      const component = fixture.componentInstance;

      component.isOpen = true;

      fixture.detectChanges();

      const savedOverlaysComponent = fixture.debugElement.query(By.directive(SavedOverlaysComponent));
      expect(savedOverlaysComponent).not.toBeNull();
    });

    it('should not show the saved overlays list if there are no overlays saved', () => {
      const stateService = TestBed.inject(StateService);
      stateService.drawingOverlays$ = of([]);
      stateService.selectedDrawing$ = of(<any>{ id: '5678' });

      const fixture = TestBed.createComponent(DrawingCompareSidePanelComponent);
      const component = fixture.componentInstance;

      component.isOpen = true;

      fixture.detectChanges();

      const savedOverlaysComponent = fixture.debugElement.query(By.directive(SavedOverlaysComponent));
      expect(savedOverlaysComponent).toBeNull();
    });
  });

  describe('allOverlaysForEstimate$$', () => {
    it(`should create a list that contains all the overlays for an estimate`, () => {
      const stateService = TestBed.inject(StateService);
      stateService.drawingOverlays$ = of(<any>[
        { id: 'Overlay_1', name: 'Test1', initialDrawingId: '5678', revisedDrawingId: '9101112' },
        { id: 'Overlay_2', name: 'Test3', initialDrawingId: '9101112', revisedDrawingId: '1234' },
        { id: 'Overlay_3', name: 'Test2', initialDrawingId: '1234', revisedDrawingId: '5678' },
      ]);     

      const fixture = TestBed.createComponent(DrawingCompareSidePanelComponent);
      const component = fixture.componentInstance;

      let result;
      component.allOverlaysForEstimate$.subscribe((overlays) => (result = overlays));
      fixture.detectChanges();

      expect(result).toEqual([
        { id: 'Overlay_1', name: 'Test1', initialDrawingId: '5678', revisedDrawingId: '9101112' },
        { id: 'Overlay_2', name: 'Test3', initialDrawingId: '9101112', revisedDrawingId: '1234' },
        { id: 'Overlay_3', name: 'Test2', initialDrawingId: '1234', revisedDrawingId: '5678' },
      ]);
    });
  });


  describe('overlaysForDrawing$', () => {
    it(`should create a list that contains only overlays where either the initial drawing or the revised drawing match the current active drawing 
        and set the active drawing to the selected drawing`, () => {
      const stateService = TestBed.inject(StateService);
      stateService.drawingOverlays$ = of(<any>[
        { id: 'Overlay_1', name: 'Test1', initialDrawingId: '5678', revisedDrawingId: '9101112' },
        { id: 'Overlay_2', name: 'Test3', initialDrawingId: '9101112', revisedDrawingId: '1234' },
        { id: 'Overlay_3', name: 'Test2', initialDrawingId: '1234', revisedDrawingId: '5678' },
      ]);
      stateService.selectedDrawing$ = of(<any>{ id: '5678' });

      const fixture = TestBed.createComponent(DrawingCompareSidePanelComponent);
      const component = fixture.componentInstance;

      let result;
      component.overlaysForDrawing$.subscribe((overlays) => (result = overlays));
      fixture.detectChanges();

      expect(result).toEqual([
        { id: 'Overlay_1', name: 'Test1', initialDrawingId: '5678', revisedDrawingId: '9101112' },
        { id: 'Overlay_3', name: 'Test2', initialDrawingId: '1234', revisedDrawingId: '5678' },
      ]);
      expect(component.activeDrawing).toEqual(<any>{ id: '5678' });
    });

    it('should not show the saved overlays list if there are no overlays saved', () => {
      const stateService = TestBed.inject(StateService);
      stateService.drawingOverlays$ = of([]);
      stateService.selectedDrawing$ = of(<any>{ id: '5678' });

      const fixture = TestBed.createComponent(DrawingCompareSidePanelComponent);
      const component = fixture.componentInstance;

      component.isOpen = true;

      fixture.detectChanges();

      const savedOverlaysComponent = fixture.debugElement.query(By.directive(SavedOverlaysComponent));
      expect(savedOverlaysComponent).toBeNull();
    });
  });

  describe('No Saved Overlays Infographic', () => {
    it('should show the Infographic if there are no overlays saved', () => {
      const stateService = TestBed.inject(StateService);
      stateService.drawingOverlays$ = of([]);
      stateService.selectedDrawing$ = of(<any>{ id: '5678' });

      const fixture = TestBed.createComponent(DrawingCompareSidePanelComponent);
      const component = fixture.componentInstance;
      component.isOpen = true;

      fixture.detectChanges();

      const mepInfographicComponent = fixture.debugElement.query(By.directive(MepInfographicComponent));
      expect(mepInfographicComponent).not.toBeNull();
    });

    it('should not show the Infographic if there are overlays saved that match the active drawing', () => {
      const stateService = TestBed.inject(StateService);
      stateService.drawingOverlays$ = of([{ id: '123', name: 'Test1', initialDrawingId: '5678' } as DrawingOverlay]);
      stateService.selectedDrawing$ = of(<any>{ id: '5678' });

      const fixture = TestBed.createComponent(DrawingCompareSidePanelComponent);
      const component = fixture.componentInstance;
      component.isOpen = true;

      fixture.detectChanges();

      const mepInfographicComponent = fixture.debugElement.query(By.directive(MepInfographicComponent));
      expect(mepInfographicComponent).toBeNull();
    });
  });

  describe('onShowOverlayClicked', () => {
    it('should find the overlay to show from a list of overlays and call setOverlayImage if the overlay is to be shown and set current overlay to the overlay to be shown', () => {
      const fixture = TestBed.createComponent(DrawingCompareSidePanelComponent);
      const component = fixture.componentInstance;
      component.currentOverlay = null;
      component.activeDrawing = <any>{ id: 'activeDrawing_123' };
      spyOn(canvasManager, 'setOverlayImage');
      spyOn(canvasManager, 'removeOverlayImage');
      component.overlaysForDrawing = <any>[
        { id: '123', name: 'Test1' },
        { id: '456', name: 'Test2' },
      ];

      component.onShowOverlayClicked({ show: true, overlayId: '456' });

      expect(canvasManager.setOverlayImage).toHaveBeenCalledWith(
        <any>{ id: '456', name: 'Test2' },
        'activeDrawing_123'
      );
      expect(canvasManager.removeOverlayImage).not.toHaveBeenCalled();
      expect(component.currentOverlay).toEqual(<any>{ id: '456', name: 'Test2' });
    });

    it('should remove the current overlay image if show is false and set current overlay to null', () => {
      const fixture = TestBed.createComponent(DrawingCompareSidePanelComponent);
      const component = fixture.componentInstance;
      component.activeDrawing = <any>{ id: 'activeDrawing_123' };
      component.currentOverlay = <any>{ id: '123456789' };
      spyOn(canvasManager, 'setOverlayImage');
      spyOn(canvasManager, 'removeOverlayImage');
      component.overlaysForDrawing = <any>[
        { id: '123', name: 'Test1' },
        { id: '456', name: 'Test2' },
      ];

      component.onShowOverlayClicked({ show: false, overlayId: '456' });

      expect(canvasManager.setOverlayImage).not.toHaveBeenCalled();
      expect(canvasManager.removeOverlayImage).toHaveBeenCalledWith(<any>{ id: 'activeDrawing_123' });
      expect(component.currentOverlay).toBeNull();
    });

    it('should remove the current overlay image if the overlay to show is not in the list of saved overlays and set current overlay to null', () => {
      const fixture = TestBed.createComponent(DrawingCompareSidePanelComponent);
      const component = fixture.componentInstance;
      component.activeDrawing = <any>{ id: 'activeDrawing_123' };
      component.currentOverlay = <any>{ id: '123456789' };
      spyOn(canvasManager, 'setOverlayImage');
      spyOn(canvasManager, 'removeOverlayImage');
      component.overlaysForDrawing = <any>[
        { id: '123', name: 'Test1' },
        { id: '456', name: 'Test2' },
      ];

      component.onShowOverlayClicked({ show: true, overlayId: '789' });

      expect(canvasManager.removeOverlayImage).toHaveBeenCalledWith(<any>{ id: 'activeDrawing_123' });
      expect(component.currentOverlay).toBeNull();
    });
  });

  describe('onDeleteClicked', () => {
    it('should delete the drawing overlay', () => {
      const stateService = TestBed.inject(StateService);
      spyOn(stateService, 'deleteDrawingOverlay');
      const fixture = TestBed.createComponent(DrawingCompareSidePanelComponent);
      const component = fixture.componentInstance;
      component.currentOverlay = null;
      spyOn(canvasManager, 'removeOverlayImage');

      component.onDeleteClicked({ id: '456' });

      expect(canvasManager.removeOverlayImage).not.toHaveBeenCalled();
      expect(stateService.deleteDrawingOverlay).toHaveBeenCalledWith('456');
    });

    it('should first clear the overlay from the screen if currently being viewed before then deleting the drawing overlay', () => {
      const stateService = TestBed.inject(StateService);
      spyOn(stateService, 'deleteDrawingOverlay');
      const fixture = TestBed.createComponent(DrawingCompareSidePanelComponent);
      const component = fixture.componentInstance;
      component.activeDrawing = <any>{ id: '123' };
      component.currentOverlay = <any>{ id: '456' };
      spyOn(canvasManager, 'removeOverlayImage');

      component.onDeleteClicked({ id: '456' });

      expect(canvasManager.removeOverlayImage).toHaveBeenCalled();
      expect(stateService.deleteDrawingOverlay).toHaveBeenCalledWith('456');
    });
  });

  describe('onExportOverlayClicked', () => {
    it('should show the export overlay popup window', () => {
      const fixture = TestBed.createComponent(DrawingCompareSidePanelComponent);
      const component = fixture.componentInstance;
      component.isExportOverlayPopupOpen = false;
     
      component.onExportOverlayClicked();

      expect(component.isExportOverlayPopupOpen).toBe(true);
    });
  });

  describe('onCloseExportOverlayClicked', () => {
    it('should hide the export overlay popup window', () => {
      const fixture = TestBed.createComponent(DrawingCompareSidePanelComponent);
      const component = fixture.componentInstance;
      component.isExportOverlayPopupOpen = true;
     
      component.onCloseExportOverlayClicked();

      expect(component.isExportOverlayPopupOpen).toBe(false);
    });
  });
});

import { ChangeDetectionStrategy, Component, ContentChildren, forwardRef, QueryList, TemplateRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { CanvasManager } from '@hcworkspace/shared/canvas-framework/util';
import { Drawing, DrawingOverlay } from '@hcworkspace/shared/estimating/drawings/model';
import { MepInfographicComponent } from '@hcworkspace/shared/user-interface/mep-infographic';
import { SliderPanelComponent } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockComponent, MockService, MockModule } from 'ng-mocks';
import { ColorPickerModule } from 'ngx-color-picker';
import { of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { SavedOverlaysComponent } from '../saved-overlays/saved-overlays.component';
import { DrawingCompareSidePanelComponent } from './compare-drawing-side-panel.component';
import { ExportOverlayPopupComponent } from '../export-overlay-popup/export-overlay-popup.component';
import { OverlaySettingsComponent } from '../overlay-settings/overlay-settings.component';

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
  let stateService: StateService;
  let canvasManager: CanvasManager;

  beforeEach(async () => {
    MockModule(ColorPickerModule),
    canvasManager = MockService(CanvasManager);
    spyOnAllFunctions(canvasManager);
    (canvasManager.setOverlayImage as jasmine.Spy).and.returnValue(Promise.resolve());

    stateService = MockService(StateService, {
      selectedEstimateId$: of('estimate-id'),
      updateDrawingOverlay: jasmine.createSpy('updateDrawingOverlay') as any,
      drawingOverlays$: of([]),
      selectedDrawing$: of({ id: '1234' } as Drawing),
      deleteDrawingOverlay: jasmine.createSpy('deleteDrawingOverlay') as any,
      allDrawings$: of([])
    });

    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [
        DrawingCompareSidePanelComponent,
        MockComponent(MepInfographicComponent),
        SliderPanelMockComponent,
        MockComponent(SavedOverlaysComponent),
        MockComponent(ExportOverlayPopupComponent),
        MockComponent(OverlaySettingsComponent)
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: StateService, useValue: stateService },
        { provide: CanvasManager, useValue: canvasManager },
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
        and set the active drawing to the selected drawing and deselect any selected items`, () => {
      const stateService = TestBed.inject(StateService);
      stateService.drawingOverlays$ = of(<any>[
        { id: 'Overlay_1', name: 'Test1', initialDrawingId: '5678', revisedDrawingId: '9101112' },
        { id: 'Overlay_2', name: 'Test3', initialDrawingId: '9101112', revisedDrawingId: '1234' },
        { id: 'Overlay_3', name: 'Test2', initialDrawingId: '1234', revisedDrawingId: '5678' },
      ]);
      stateService.selectedDrawing$ = of(<any>{ id: '5678' });

      const fixture = TestBed.createComponent(DrawingCompareSidePanelComponent);
      const component = fixture.componentInstance;
      component.savedOverlaysComponent = {deselectAll(){}} as SavedOverlaysComponent;
      spyOn(component.savedOverlaysComponent,"deselectAll");

      let result;
      component.ngOnInit();
      component.overlaysForDrawing$.subscribe((overlays) => (result = overlays));

      expect(result).toEqual([
        { id: 'Overlay_1', name: 'Test1', initialDrawingId: '5678', revisedDrawingId: '9101112' },
        { id: 'Overlay_3', name: 'Test2', initialDrawingId: '1234', revisedDrawingId: '5678' },
      ]);
      expect(component.activeDrawing).toEqual(<any>{ id: '5678' });
      expect(component.savedOverlaysComponent.deselectAll).toHaveBeenCalled();
    });

    it('should cover cases for initOverlaysForDrawing', () => {  
      const savedOverlays = [
        { id: 'Overlay_1', name: 'Test1', initialDrawingId: '5678', revisedDrawingId: '9101112' },
        { id: 'Overlay_2', name: 'Test3', initialDrawingId: '9101112', revisedDrawingId: '1234' },
        { id: 'Overlay_3', name: 'Test2', initialDrawingId: '1234', revisedDrawingId: '5678' },
      ] as DrawingOverlay[];
      const selectedDrawing = { id: '5678' } as Drawing;
      const fixture = TestBed.createComponent(DrawingCompareSidePanelComponent);
      const component = fixture.componentInstance;

      component.currentOverlay = savedOverlays[1]; 
      component.initOverlaysForDrawing(savedOverlays, undefined);
      expect(component.overlaysForDrawing.length).toBe(2);

      component.initOverlaysForDrawing(savedOverlays, selectedDrawing);
      expect(component.overlaysForDrawing[0].id).toBe(savedOverlays[0].id);
    });

    it('should not show the saved overlays list if there are no overlays saved', () => {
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
      stateService.drawingOverlays$ = of([]);
      stateService.selectedDrawing$ = of(<any>{ id: '5678' });

      const fixture = TestBed.createComponent(DrawingCompareSidePanelComponent);
      const component = fixture.componentInstance;
      component.isOpen = true;

      fixture.detectChanges();

      const mepInfographicComponent = fixture.debugElement.query(By.directive(MepInfographicComponent));
      expect(mepInfographicComponent).not.toBeNull();
    });

    it('should hide the button row if there are no overlays', () => {
      stateService.drawingOverlays$ = of([]);
      stateService.selectedDrawing$ = of(<any>{ id: '5678' });

      const fixture = TestBed.createComponent(DrawingCompareSidePanelComponent);
      const component = fixture.componentInstance;
      component.isOpen = true;

      fixture.detectChanges();

      const buttonRow = fixture.debugElement.query(By.css(".buttonRow"));
      expect(buttonRow).toBeNull();
    });

    it('should not show the Infographic if there are overlays saved that match the active drawing', () => {
      stateService.drawingOverlays$ = of([{ id: '123', name: 'Test1', initialDrawingId: '5678' } as DrawingOverlay]);
      stateService.selectedDrawing$ = of(<any>{ id: '5678' });

      const fixture = TestBed.createComponent(DrawingCompareSidePanelComponent);
      const component = fixture.componentInstance;
      component.isOpen = true;

      fixture.detectChanges();

      const mepInfographicComponent = fixture.debugElement.query(By.directive(MepInfographicComponent));
      expect(mepInfographicComponent).toBeNull();
    });

    it('should show the button row if there are overlays', () => {
      stateService.drawingOverlays$ = of([{ id: '123', name: 'Test1', initialDrawingId: '5678' } as DrawingOverlay]);
      stateService.selectedDrawing$ = of(<any>{ id: '5678' });

      const fixture = TestBed.createComponent(DrawingCompareSidePanelComponent);
      const component = fixture.componentInstance;
      component.isOpen = true;

      fixture.detectChanges();

      const buttonRow = fixture.debugElement.query(By.css(".buttonRow"));
      expect(buttonRow).not.toBeNull();
    });

  });

  describe('getDrawingName', () => {
    it('should set the overlay drawingname to deleted drawing if the overlay drawing has been deleted', () => {
      const stateService = TestBed.inject(StateService);
      stateService.allDrawings$ = of(<any>[{id:"initial_1234", name: "active-drawing" }]);
      
      const fixture = TestBed.createComponent(DrawingCompareSidePanelComponent);
      const component = fixture.componentInstance;
      component.overlaySettingsComponent = <any>{
        resetSettings(){}
      };
      
      component.currentOverlay = null;
      component.activeDrawing = { id: 'test-initial-drawing-id', name: "active-drawing"} as Drawing;
      const expectedOverlay = {
        id: '456',
        name: 'Test2',
        initialDrawingId: 'test-initial-drawing-id',
        initialDrawingPath: 'test-initial-drawing-path',
        revisedDrawingId: 'test-revised-drawing-id',
        revisedDrawingPath: 'test-revised-drawing-path',
        initialDrawingColor: 'test-initial-color',
        initialDrawingTransparency: 0,
        initialDrawingMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
        revisedDrawingColor: 'test-revised-color',
        revisedDrawingTransparency: 35,
        revisedDrawingMatrix: { a: 6, b: 5, c: 4, d: 3, tx: 2, ty: 1 },
      } as DrawingOverlay;
      component.overlaysForDrawing = [{ id: '123', name: 'Test1' }, expectedOverlay] as DrawingOverlay[];
      (canvasManager.setOverlayImage as jasmine.Spy).calls.reset();
      (canvasManager.removeOverlayImage as jasmine.Spy).calls.reset();

      component.onShowOverlayClicked({ show: true, overlayId: '456' });
    
      expect(component.activeDrawingName).toEqual("active-drawing");
      expect(component.overlayDrawingName).toEqual('en.sharedAnnotations.drawingCompare.deletedDrawing');
    });
  })

  describe('onShowOverlayClicked', () => {
    describe('if the clicked overlay exists in the list and is different', () => {
      describe('if the active drawing is NOT the revised in the overlay', () => {
        it('should set the overlay on the canvas using revised data', () => {
          const stateService = TestBed.inject(StateService);
          stateService.allDrawings$ = of(<any>[{id:"initial_1234", name: "active-drawing" },{id:"test-revised-drawing-id", name: "overlay-drawing" }]);
          
          const fixture = TestBed.createComponent(DrawingCompareSidePanelComponent);
          const component = fixture.componentInstance;
          component.overlaySettingsComponent = <any>{
            resetSettings(){}
          };
          
          spyOn(component.overlaySettingsComponent,"resetSettings").and.returnValue();
          component.currentOverlay = null;
          component.activeDrawing = { id: 'test-initial-drawing-id', name: "active-drawing"} as Drawing;
          const expectedOverlay = {
            id: '456',
            name: 'Test2',
            initialDrawingId: 'test-initial-drawing-id',
            initialDrawingPath: 'test-initial-drawing-path',
            revisedDrawingId: 'test-revised-drawing-id',
            revisedDrawingPath: 'test-revised-drawing-path',
            initialDrawingColor: 'test-initial-color',
            initialDrawingTransparency: 0,
            initialDrawingMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
            revisedDrawingColor: 'test-revised-color',
            revisedDrawingTransparency: 35,
            revisedDrawingMatrix: { a: 6, b: 5, c: 4, d: 3, tx: 2, ty: 1 },
          } as DrawingOverlay;
          component.overlaysForDrawing = [{ id: '123', name: 'Test1' }, expectedOverlay] as DrawingOverlay[];
          (canvasManager.setOverlayImage as jasmine.Spy).calls.reset();
          (canvasManager.removeOverlayImage as jasmine.Spy).calls.reset();

          component.onShowOverlayClicked({ show: true, overlayId: '456' });

          expect(canvasManager.setOverlayImage).toHaveBeenCalledWith({
            overlayDrawingPath: 'test-revised-drawing-path',
            overlayMatrix: { a: 6, b: 5, c: 4, d: 3, tx: 2, ty: 1 },
            invertOverlayMatrix: false,
            overlayColor: 'test-revised-color',
            activeColor: 'test-initial-color',
            overlayOpacity: 0.65,
            activeOpacity: 1,
          });
          expect(canvasManager.removeOverlayImage).not.toHaveBeenCalled();
          expect(component.currentOverlay).toEqual(expectedOverlay);
          expect(component.activeDrawingName).toEqual("active-drawing");
          expect(component.overlayDrawingName).toEqual("overlay-drawing");
          expect(component.overlaySettingsComponent.resetSettings).toHaveBeenCalled();
        });
      });

      describe('if the active drawing is the revised in the overlay', () => {
        it('if the active drawing does NOT have a transform matrix, should set the overlay on the canvas using initial data and inverted revised transform matrix', () => {
          const stateService = TestBed.inject(StateService);
          stateService.allDrawings$ = of(<any>[{id:"test-initial-drawing-id", name: "initial-drawing" },{id:"test-revised-drawing-id", name: "overlay-drawing" }]);
          const fixture = TestBed.createComponent(DrawingCompareSidePanelComponent);
          const component = fixture.componentInstance;
          component.overlaySettingsComponent = <any>{
            resetSettings(){}
          };
          
          spyOn(component.overlaySettingsComponent,"resetSettings").and.returnValue();
          component.currentOverlay = null;
          component.activeDrawing = { id: 'test-revised-drawing-id', name: "revised-drawing" } as Drawing;
          const expectedOverlay = {
            id: '456',
            name: 'Test2',
            initialDrawingId: 'test-initial-drawing-id',
            initialDrawingPath: 'test-initial-drawing-path',
            revisedDrawingId: 'test-revised-drawing-id',
            revisedDrawingPath: 'test-revised-drawing-path',
            initialDrawingColor: 'test-initial-color',
            initialDrawingTransparency: 0,
            initialDrawingMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
            revisedDrawingColor: 'test-revised-color',
            revisedDrawingTransparency: 35,
            revisedDrawingMatrix: { a: 6, b: 5, c: 4, d: 3, tx: 2, ty: 1 },
          } as DrawingOverlay;
          component.overlaysForDrawing = [{ id: '123', name: 'Test1' }, expectedOverlay] as DrawingOverlay[];
          (canvasManager.setOverlayImage as jasmine.Spy).calls.reset();
          (canvasManager.removeOverlayImage as jasmine.Spy).calls.reset();

          component.onShowOverlayClicked({ show: true, overlayId: '456' });

          expect(canvasManager.setOverlayImage).toHaveBeenCalledWith({
            overlayDrawingPath: 'test-initial-drawing-path',
            overlayMatrix: { a: 6, b: 5, c: 4, d: 3, tx: 2, ty: 1 },
            invertOverlayMatrix: true,
            overlayColor: 'test-revised-color',
            activeColor: 'test-initial-color',
            overlayOpacity: 0.65,
            activeOpacity: 1,
          });
          expect(canvasManager.removeOverlayImage).not.toHaveBeenCalled();
          expect(component.currentOverlay).toEqual(expectedOverlay);
          expect(component.activeDrawingName).toEqual("revised-drawing");
          expect(component.overlayDrawingName).toEqual("initial-drawing");
          expect(component.overlaySettingsComponent.resetSettings).toHaveBeenCalled();
        });

        it('if the active drawing does have a transform matrix, should set the overlay on the canvas using initial data', () => {
          const fixture = TestBed.createComponent(DrawingCompareSidePanelComponent);
          const component = fixture.componentInstance;
          component.currentOverlay = null;
          component.activeDrawing = {
            id: 'test-revised-drawing-id',
            transformMatrix: { a: -1, b: -2, c: -3, d: -4, tx: -5, ty: -6 },
          } as Drawing;
          const expectedOverlay = {
            id: '456',
            name: 'Test2',
            initialDrawingId: 'test-initial-drawing-id',
            initialDrawingPath: 'test-initial-drawing-path',
            revisedDrawingId: 'test-revised-drawing-id',
            revisedDrawingPath: 'test-revised-drawing-path',
            initialDrawingColor: 'test-initial-color',
            initialDrawingTransparency: 0,
            initialDrawingMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
            revisedDrawingColor: 'test-revised-color',
            revisedDrawingTransparency: 35,
            revisedDrawingMatrix: { a: 6, b: 5, c: 4, d: 3, tx: 2, ty: 1 },
          } as DrawingOverlay;
          component.overlaysForDrawing = [{ id: '123', name: 'Test1' }, expectedOverlay] as DrawingOverlay[];
          (canvasManager.setOverlayImage as jasmine.Spy).calls.reset();
          (canvasManager.removeOverlayImage as jasmine.Spy).calls.reset();

          component.onShowOverlayClicked({ show: true, overlayId: '456' });

          expect(canvasManager.setOverlayImage).toHaveBeenCalledWith({
            overlayDrawingPath: 'test-initial-drawing-path',
            overlayMatrix: Object({ a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 }),
            invertOverlayMatrix: false,
            overlayColor: 'test-revised-color',
            activeColor: 'test-initial-color',
            overlayOpacity: 0.65,
            activeOpacity: 1,
          });
          expect(canvasManager.removeOverlayImage).not.toHaveBeenCalled();
          expect(component.currentOverlay).toEqual(expectedOverlay);
        });
      });
    });

    it('if the clicked overlay exists in the list and is already shown, it should remove the current overlay image', () => {
      const fixture = TestBed.createComponent(DrawingCompareSidePanelComponent);
      const component = fixture.componentInstance;
      component.activeDrawing = <any>{ id: 'activeDrawing_123' };
      component.currentOverlay = <any>{ id: '123456789' };
      component.overlaysForDrawing = <any>[
        { id: '123', name: 'Test1' },
        { id: '456', name: 'Test2' },
      ];
      (canvasManager.setOverlayImage as jasmine.Spy).calls.reset();
      (canvasManager.removeOverlayImage as jasmine.Spy).calls.reset();

      component.onShowOverlayClicked({ show: false, overlayId: '456' });

      expect(canvasManager.setOverlayImage).not.toHaveBeenCalled();
      expect(canvasManager.removeOverlayImage).toHaveBeenCalledWith();
      expect(component.currentOverlay).toBeNull();
    });

    it('if clicked overlay is not in the list, it should remove the current overlay image', () => {
      const fixture = TestBed.createComponent(DrawingCompareSidePanelComponent);
      const component = fixture.componentInstance;
      component.activeDrawing = <any>{ id: 'activeDrawing_123' };
      component.currentOverlay = <any>{ id: '123456789' };
      component.overlaysForDrawing = <any>[
        { id: '123', name: 'Test1' },
        { id: '456', name: 'Test2' },
      ];
      (canvasManager.setOverlayImage as jasmine.Spy).calls.reset();
      (canvasManager.removeOverlayImage as jasmine.Spy).calls.reset();

      component.onShowOverlayClicked({ show: true, overlayId: '789' });

      expect(canvasManager.setOverlayImage).not.toHaveBeenCalled();
      expect(canvasManager.removeOverlayImage).toHaveBeenCalledWith();
      expect(component.currentOverlay).toBeNull();
    });



  });

  describe('onDeleteClicked', () => {
    it('should delete the drawing overlay', () => {
      const fixture = TestBed.createComponent(DrawingCompareSidePanelComponent);
      const component = fixture.componentInstance;
      component.currentOverlay = null;
      component.selectedItem = <any>{ id: '456' };
      (canvasManager.removeOverlayImage as jasmine.Spy).calls.reset();

      component.onDeleteClicked();

      expect(canvasManager.removeOverlayImage).not.toHaveBeenCalled();
      expect(stateService.deleteDrawingOverlay).toHaveBeenCalledWith('456');
    });

    it('should first clear the overlay from the screen if currently being viewed before then deleting the drawing overlay', () => {
      const fixture = TestBed.createComponent(DrawingCompareSidePanelComponent);
      const component = fixture.componentInstance;
      component.activeDrawing = <any>{ id: '123' };
      component.currentOverlay = <any>{ id: '456' };
      component.selectedItem = <any>{ id: '456' };
      (canvasManager.removeOverlayImage as jasmine.Spy).calls.reset();

      component.onDeleteClicked();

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

  describe('onChangedOverlaySettings', () => {
    it('should change the color and/or transparancy', () => {
      const fixture = TestBed.createComponent(DrawingCompareSidePanelComponent);
      const component = fixture.componentInstance;
      const event1 = { isOverlayImage: false, color: "#123456", transparency: 11};
      const event2 = { isOverlayImage: true, color: "#654321", transparency: 22};
      const currentOverlay = {
        id: '456',
        name: 'Test2',
        initialDrawingId: 'test-initial-drawing-id',
        initialDrawingPath: 'test-initial-drawing-path',
        revisedDrawingId: 'test-revised-drawing-id',
        revisedDrawingPath: 'test-revised-drawing-path',
        initialDrawingColor: 'test-initial-color',
        initialDrawingTransparency: 0,
        initialDrawingMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
        revisedDrawingColor: 'test-revised-color',
        revisedDrawingTransparency: 35,
        revisedDrawingMatrix: { a: 6, b: 5, c: 4, d: 3, tx: 2, ty: 1 },
      } as DrawingOverlay;

      component.currentOverlay = currentOverlay;
      component.overlaysForDrawing = [component.currentOverlay];  
      
      component.onChangedOverlaySettings(undefined);
      expect(component.currentOverlay.initialDrawingTransparency).toBe(0);

      component.onChangedOverlaySettings(event1);
      expect(component.currentOverlay.initialDrawingColor).toBe("#123456");
      expect(component.currentOverlay.initialDrawingTransparency).toBe(11);

      component.onChangedOverlaySettings(event2);
      expect(component.currentOverlay.revisedDrawingColor).toBe("#654321");
      expect(component.currentOverlay.revisedDrawingTransparency).toBe(22);
    });
  });


  describe('onSelectedItemChanged', () => {
    it('should set the selected item', () => {
      const fixture = TestBed.createComponent(DrawingCompareSidePanelComponent);
      const component = fixture.componentInstance;
      component.selectedItem = null;

      component.onSelectedItemChanged({id: "12345"});

      expect(component.selectedItem).toEqual(<any>{id: "12345"});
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

  describe('cloneAndReplaceOverlay', () => {
    it('should cloneAndReplaceOverlay', () => {
      const fixture = TestBed.createComponent(DrawingCompareSidePanelComponent);
      const component = fixture.componentInstance;
      const overlay1: DrawingOverlay = { name: "first" } as DrawingOverlay;
      const overlay2: DrawingOverlay = { name: "second" } as DrawingOverlay;
      const overlay3: DrawingOverlay = { name: "third" } as DrawingOverlay;
      const overlayList = [overlay1, overlay2];

      let clone = component.cloneAndReplaceOverlay(overlayList, overlay2);

      expect(clone === overlay2).toBeFalse();
      expect(clone.name).toBe(overlay2.name);
      expect(clone === overlayList[1]).toBeTrue();

      clone = component.cloneAndReplaceOverlay(overlayList, overlay3);
      expect(clone === overlay3).toBeTrue();
    });
  });  
});

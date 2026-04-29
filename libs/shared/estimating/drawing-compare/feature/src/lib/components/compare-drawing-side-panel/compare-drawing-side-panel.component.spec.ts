import { TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection, signal } from '@angular/core';
import { By } from '@angular/platform-browser';
import { DrawingCompareFacade } from '@hcworkspace/shared/estimating/drawing-compare/data-access';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { Drawing, DrawingOverlay } from '@hcworkspace/shared/estimating/drawings/model';
import { DrawingCompareManager } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { MepInfographicComponent } from '@hcworkspace/shared/user-interface/mep-infographic';
import { SliderPanelTestDoubleComponent } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { ColorPickerDirective } from 'ngx-color-picker';
import { of } from 'rxjs';
import { ExportOverlayPopupComponent } from '../export-overlay-popup/export-overlay-popup.component';
import { OverlaySettingsComponent } from '../overlay-settings/overlay-settings.component';
import { SavedOverlaysComponent } from '../saved-overlays/saved-overlays.component';
import { DrawingCompareSidePanelComponent } from './compare-drawing-side-panel.component';
import { SharedUserCompanySettingsApi } from '@hcworkspace/shared/estimating/user-company-settings/api';
import { defaultData } from '@hcworkspace/shared/estimating/user-company-settings/model';
import { UserSettingsApi } from '@hcworkspace/shared/platform/user-settings/api';

describe('DrawingCompareSidePanelComponent', () => {
  let drawingsApiStub: DrawingsApi;
  let drawingCompareManager: DrawingCompareManager;
  let drawingCompareFacade: DrawingCompareFacade;
  let sharedUserCompanySettingsApi: SharedUserCompanySettingsApi;
  let userSettingsApi: UserSettingsApi;

  afterEach(() => {
    jest.clearAllMocks();
  });

  beforeEach(async () => {
    drawingCompareManager = MockService(DrawingCompareManager);
    jest.spyOn(drawingCompareManager, 'removeOverlayImage');
    jest.spyOn(drawingCompareManager, 'setOverlayImage').mockResolvedValue(undefined);

    drawingCompareFacade = MockService(DrawingCompareFacade, {
      setDrawingCompareMode: jest.fn(),
    });

    drawingsApiStub = MockService(DrawingsApi, {
      updateDrawingOverlay: jest.fn(),
      drawingOverlays$: of([]),
      selectedDrawing$: of({ id: '1234' } as Drawing),
      deleteDrawingOverlay: jest.fn(),
      allActiveAndInactiveDrawings$: of([]),
    });

    jest.spyOn(drawingsApiStub, 'deleteDrawingOverlay');

    sharedUserCompanySettingsApi = MockService(SharedUserCompanySettingsApi, {
      userCompanySettings: signal(defaultData),
    });
    userSettingsApi = MockService(UserSettingsApi, {
      updateUserSettings: jest.fn(),
    });

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      declarations: [
        DrawingCompareSidePanelComponent,
        MockComponent(MepInfographicComponent),
        SliderPanelTestDoubleComponent,
        MockComponent(SavedOverlaysComponent),
        MockComponent(ExportOverlayPopupComponent),
        MockComponent(OverlaySettingsComponent),
        MockDirective(ColorPickerDirective),
      ],
      providers: [
        { provide: DrawingsApi, useFactory: () => drawingsApiStub },
        { provide: DrawingCompareManager, useValue: drawingCompareManager },
        { provide: DrawingCompareFacade, useValue: drawingCompareFacade },
        { provide: SharedUserCompanySettingsApi, useFactory: () => sharedUserCompanySettingsApi },
        { provide: UserSettingsApi, useFactory: () => userSettingsApi },
        provideZoneChangeDetection()
      ],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(DrawingCompareSidePanelComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  describe('onPanelClosed', () => {
    it('should close the panel', () => {
      const fixture = TestBed.createComponent(DrawingCompareSidePanelComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.onPanelClosed();

      expect(drawingCompareFacade.setDrawingCompareMode).toHaveBeenCalledWith(false);
    });
  });

  it('should emit compareDrawingClicked when compare drawings is clicked', () => {
    const fixture = TestBed.createComponent(DrawingCompareSidePanelComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    jest.spyOn(component.compareDrawingClicked, 'emit');
    component.onCompareDrawingsButtonClicked();

    expect(component.compareDrawingClicked.emit).toHaveBeenCalled();
  });

  describe('Saved Overlays List', () => {
    it('should show the saved overlays list if there are overlays saved that match', () => {
      drawingsApiStub.drawingOverlays$ = of([{ id: '123', name: 'Test1', initialDrawingId: '5678' } as DrawingOverlay]);
      drawingsApiStub.selectedDrawing$ = of(<any>{ id: '5678' });

      const fixture = TestBed.createComponent(DrawingCompareSidePanelComponent);
      const component = fixture.componentInstance;

      component.isOpen = true;

      fixture.detectChanges();

      const savedOverlaysComponent = fixture.debugElement.query(By.directive(SavedOverlaysComponent));
      expect(savedOverlaysComponent).not.toBeNull();
    });

    it('should not show the saved overlays list if there are no overlays saved', () => {
      drawingsApiStub.drawingOverlays$ = of([]);
      drawingsApiStub.selectedDrawing$ = of(<any>{ id: '5678' });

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
      const drawingsApi = TestBed.inject(DrawingsApi);
      drawingsApi.drawingOverlays$ = of(<any>[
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
      const drawingsApi = TestBed.inject(DrawingsApi);
      drawingsApi.drawingOverlays$ = of(<any>[
        { id: 'Overlay_1', name: 'Test1', initialDrawingId: '5678', revisedDrawingId: '9101112' },
        { id: 'Overlay_2', name: 'Test3', initialDrawingId: '9101112', revisedDrawingId: '1234' },
        { id: 'Overlay_3', name: 'Test2', initialDrawingId: '1234', revisedDrawingId: '5678' },
      ]);
      drawingsApi.selectedDrawing$ = of(<any>{ id: '5678' });

      const fixture = TestBed.createComponent(DrawingCompareSidePanelComponent);
      const component = fixture.componentInstance;
      jest.spyOn(component, 'setCurrentOverlay');
      component.savedOverlaysComponent = { deselectAll() {} } as SavedOverlaysComponent;
      jest.spyOn(component.savedOverlaysComponent, 'deselectAll');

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

    it(`should setCurrentOverlay with null if no overlays
        and set the active drawing to the selected drawing and deselect any selected items`, () => {
      const drawingsApi = TestBed.inject(DrawingsApi);
      drawingsApi.drawingOverlays$ = of(<any>[]);
      drawingsApi.selectedDrawing$ = of(<any>{ id: '5678' });

      const fixture = TestBed.createComponent(DrawingCompareSidePanelComponent);
      const component = fixture.componentInstance;
      jest.spyOn(component, 'setCurrentOverlay');
      component.savedOverlaysComponent = { deselectAll() {} } as SavedOverlaysComponent;

      let result;
      component.ngOnInit();
      component.overlaysForDrawing$.subscribe((overlays) => (result = overlays));

      expect(component.setCurrentOverlay).toHaveBeenCalledWith(null);
    });

    it('should not show the saved overlays list if there are no overlays saved', () => {
      drawingsApiStub.drawingOverlays$ = of([]);
      drawingsApiStub.selectedDrawing$ = of(<any>{ id: '5678' });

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
      drawingsApiStub.drawingOverlays$ = of([]);
      drawingsApiStub.selectedDrawing$ = of(<any>{ id: '5678' });

      const fixture = TestBed.createComponent(DrawingCompareSidePanelComponent);
      const component = fixture.componentInstance;
      component.isOpen = true;

      fixture.detectChanges();

      const mepInfographicComponent = fixture.debugElement.query(By.directive(MepInfographicComponent));
      expect(mepInfographicComponent).not.toBeNull();
    });

    it('should hide the button row if there are no overlays', () => {
      drawingsApiStub.drawingOverlays$ = of([]);
      drawingsApiStub.selectedDrawing$ = of(<any>{ id: '5678' });

      const fixture = TestBed.createComponent(DrawingCompareSidePanelComponent);
      const component = fixture.componentInstance;
      component.isOpen = true;

      fixture.detectChanges();

      const buttonRow = fixture.debugElement.query(By.css('.buttonRow'));
      expect(buttonRow).toBeNull();
    });

    it('should not show the Infographic if there are overlays saved that match the active drawing', () => {
      drawingsApiStub.drawingOverlays$ = of([{ id: '123', name: 'Test1', initialDrawingId: '5678' } as DrawingOverlay]);
      drawingsApiStub.selectedDrawing$ = of(<any>{ id: '5678' });

      const fixture = TestBed.createComponent(DrawingCompareSidePanelComponent);
      const component = fixture.componentInstance;
      component.isOpen = true;

      fixture.detectChanges();

      const mepInfographicComponent = fixture.debugElement.query(By.directive(MepInfographicComponent));
      expect(mepInfographicComponent).toBeNull();
    });

    it('should show the footer buttons if there are overlays', () => {
      drawingsApiStub.drawingOverlays$ = of([{ id: '123', name: 'Test1', initialDrawingId: '5678' } as DrawingOverlay]);
      drawingsApiStub.selectedDrawing$ = of(<any>{ id: '5678' });

      const fixture = TestBed.createComponent(DrawingCompareSidePanelComponent);
      const component = fixture.componentInstance;
      component.isOpen = true;

      fixture.detectChanges();

      const deleteOverlayButton = fixture.debugElement.query(By.css('#deleteOverlayButton'));
      expect(deleteOverlayButton).not.toBeNull();

      const exportOverlayButton = fixture.debugElement.query(By.css('#drawingComparePanelExportOverlayButton'));
      expect(exportOverlayButton).not.toBeNull();

      const compareDrawingsButton = fixture.debugElement.query(By.css('#compareDrawingsButton'));
      expect(compareDrawingsButton).not.toBeNull();
    });
  });

  describe('getDrawingName', () => {
    it('should return drawing name with numberText prefix when both are present', () => {
      const drawingsApi = TestBed.inject(DrawingsApi);
      drawingsApi.allActiveAndInactiveDrawings$ = of(<any>[
        { id: 'drawing-1', name: 'Floor Plan', numberText: 'A-101' },
      ]);

      const fixture = TestBed.createComponent(DrawingCompareSidePanelComponent);
      const component = fixture.componentInstance;
      component.overlaySettingsComponent = <any>{ resetSettings() {} };

      component.currentOverlay = null;
      component.activeDrawing = { id: 'drawing-1', name: 'Floor Plan', numberText: 'A-101' } as Drawing;
      const expectedOverlay = {
        id: '456',
        name: 'Test2',
        initialDrawingId: 'drawing-1',
        initialDrawingPath: 'test-initial-drawing-path',
        revisedDrawingId: 'drawing-2',
        revisedDrawingPath: 'test-revised-drawing-path',
        initialDrawingColor: 'test-initial-color',
        initialDrawingTransparency: 0,
        initialDrawingMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
        revisedDrawingColor: 'test-revised-color',
        revisedDrawingTransparency: 35,
        revisedDrawingMatrix: { a: 6, b: 5, c: 4, d: 3, tx: 2, ty: 1 },
      } as DrawingOverlay;
      component.overlaysForDrawing = [{ id: '123', name: 'Test1' }, expectedOverlay] as DrawingOverlay[];

      component.onShowOverlayClicked({ show: true, overlayId: '456' });

      expect(component.activeDrawingName).toEqual('A-101 - Floor Plan');
    });

    it('should return only drawing name when numberText is not present', () => {
      const drawingsApi = TestBed.inject(DrawingsApi);
      drawingsApi.allActiveAndInactiveDrawings$ = of(<any>[
        { id: 'drawing-1', name: 'Floor Plan', numberText: undefined },
      ]);

      const fixture = TestBed.createComponent(DrawingCompareSidePanelComponent);
      const component = fixture.componentInstance;
      component.overlaySettingsComponent = <any>{ resetSettings() {} };

      component.currentOverlay = null;
      component.activeDrawing = { id: 'drawing-1', name: 'Floor Plan' } as Drawing;
      const expectedOverlay = {
        id: '456',
        name: 'Test2',
        initialDrawingId: 'drawing-1',
        initialDrawingPath: 'test-initial-drawing-path',
        revisedDrawingId: 'drawing-2',
        revisedDrawingPath: 'test-revised-drawing-path',
        initialDrawingColor: 'test-initial-color',
        initialDrawingTransparency: 0,
        initialDrawingMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
        revisedDrawingColor: 'test-revised-color',
        revisedDrawingTransparency: 35,
        revisedDrawingMatrix: { a: 6, b: 5, c: 4, d: 3, tx: 2, ty: 1 },
      } as DrawingOverlay;
      component.overlaysForDrawing = [{ id: '123', name: 'Test1' }, expectedOverlay] as DrawingOverlay[];

      component.onShowOverlayClicked({ show: true, overlayId: '456' });

      expect(component.activeDrawingName).toEqual('Floor Plan');
    });

    it('should return empty string when drawing name is not present', () => {
      const drawingsApi = TestBed.inject(DrawingsApi);
      drawingsApi.allActiveAndInactiveDrawings$ = of(<any>[
        { id: 'drawing-1', name: undefined, numberText: 'A-101' },
      ]);

      const fixture = TestBed.createComponent(DrawingCompareSidePanelComponent);
      const component = fixture.componentInstance;
      component.overlaySettingsComponent = <any>{ resetSettings() {} };

      component.currentOverlay = null;
      component.activeDrawing = { id: 'drawing-1', numberText: 'A-101' } as Drawing;
      const expectedOverlay = {
        id: '456',
        name: 'Test2',
        initialDrawingId: 'drawing-1',
        initialDrawingPath: 'test-initial-drawing-path',
        revisedDrawingId: 'drawing-2',
        revisedDrawingPath: 'test-revised-drawing-path',
        initialDrawingColor: 'test-initial-color',
        initialDrawingTransparency: 0,
        initialDrawingMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
        revisedDrawingColor: 'test-revised-color',
        revisedDrawingTransparency: 35,
        revisedDrawingMatrix: { a: 6, b: 5, c: 4, d: 3, tx: 2, ty: 1 },
      } as DrawingOverlay;
      component.overlaysForDrawing = [{ id: '123', name: 'Test1' }, expectedOverlay] as DrawingOverlay[];

      component.onShowOverlayClicked({ show: true, overlayId: '456' });

      expect(component.activeDrawingName).toEqual('');
    });

    it('should set the overlay drawingname to deleted drawing if the overlay drawing has been deleted', () => {
      const drawingsApi = TestBed.inject(DrawingsApi);
      drawingsApi.allActiveAndInactiveDrawings$ = of(<any>[{ id: 'test-initial-drawing-id', name: 'active-drawing' }]);

      const fixture = TestBed.createComponent(DrawingCompareSidePanelComponent);
      const component = fixture.componentInstance;
      component.overlaySettingsComponent = <any>{
        resetSettings() {},
      };

      component.currentOverlay = null;
      component.activeDrawing = { id: 'test-initial-drawing-id', name: 'active-drawing' } as Drawing;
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

      component.onShowOverlayClicked({ show: true, overlayId: '456' });

      expect(component.activeDrawingName).toEqual('active-drawing');
      expect(component.overlayDrawingName).toEqual('sharedDrawingCompareFeature.setup.deletedDrawing');
    });

    it('should format overlay drawing name with numberText when available', () => {
      const drawingsApi = TestBed.inject(DrawingsApi);
      drawingsApi.allActiveAndInactiveDrawings$ = of(<any>[
        { id: 'initial_1234', name: 'active-drawing', numberText: 'A-100' },
        { id: 'test-revised-drawing-id', name: 'revised-drawing', numberText: 'A-200' },
      ]);

      const fixture = TestBed.createComponent(DrawingCompareSidePanelComponent);
      const component = fixture.componentInstance;
      component.overlaySettingsComponent = <any>{ resetSettings() {} };

      component.currentOverlay = null;
      component.activeDrawing = { id: 'initial_1234', name: 'active-drawing', numberText: 'A-100' } as Drawing;
      const expectedOverlay = {
        id: '456',
        name: 'Test2',
        initialDrawingId: 'initial_1234',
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

      component.onShowOverlayClicked({ show: true, overlayId: '456' });

      expect(component.activeDrawingName).toEqual('A-100 - active-drawing');
      expect(component.overlayDrawingName).toEqual('A-200 - revised-drawing');
    });
  });

  describe('onShowOverlayClicked', () => {
    describe('if the clicked overlay exists in the list and is different', () => {
      describe('if the active drawing is NOT the revised in the overlay', () => {
        it('should set the overlay on the canvas using revised data', () => {
          const drawingsApi = TestBed.inject(DrawingsApi);
          drawingsApi.allActiveAndInactiveDrawings$ = of(<any>[
            { id: 'test-initial-drawing-id', name: 'active-drawing', numberText: 'A-001' },
            { id: 'test-revised-drawing-id', name: 'overlay-drawing', numberText: 'A-002' },
          ]);

          const fixture = TestBed.createComponent(DrawingCompareSidePanelComponent);
          const component = fixture.componentInstance;
          component.overlaySettingsComponent = <any>{
            resetSettings() {},
          };

          jest.spyOn(component.overlaySettingsComponent, 'resetSettings').mockReturnValue();
          component.currentOverlay = null;
          component.activeDrawing = { id: 'test-initial-drawing-id', name: 'active-drawing', numberText: 'A-001' } as Drawing;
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
            initialDrawingRotation: -90,
          } as DrawingOverlay;
          component.overlaysForDrawing = [{ id: '123', name: 'Test1' }, expectedOverlay] as DrawingOverlay[];

          component.onShowOverlayClicked({ show: true, overlayId: '456' });

          expect(drawingCompareManager.setOverlayImage).toHaveBeenCalledWith({
            overlayDrawingPath: 'test-revised-drawing-path',
            overlayMatrix: { a: 6, b: 5, c: 4, d: 3, tx: 2, ty: 1 },
            invertOverlayMatrix: false,
            overlayColor: defaultData.overlaySettings.revisedDrawingColor,
            activeColor: defaultData.overlaySettings.initialDrawingColor,
            overlayOpacity: 0.65,
            activeOpacity: 1,
            overlayRotation: -90,
          });
          expect(drawingCompareManager.removeOverlayImage).not.toHaveBeenCalled();
          expect(component.currentOverlay).toEqual(expectedOverlay);
          expect(component.activeDrawingName).toEqual('A-001 - active-drawing');
          expect(component.overlayDrawingName).toEqual('A-002 - overlay-drawing');
          expect(component.overlaySettingsComponent.resetSettings).toHaveBeenCalled();
        });
      });

      describe('if the active drawing is the revised in the overlay', () => {
        it('if the active drawing does NOT have a transform matrix, should set the overlay on the canvas using initial data and inverted revised transform matrix', () => {
          const drawingsApi = TestBed.inject(DrawingsApi);
          drawingsApi.allActiveAndInactiveDrawings$ = of(<any>[
            { id: 'test-initial-drawing-id', name: 'initial-drawing', numberText: 'B-100' },
            { id: 'test-revised-drawing-id', name: 'revised-drawing', numberText: 'B-200' },
          ]);
          const fixture = TestBed.createComponent(DrawingCompareSidePanelComponent);
          const component = fixture.componentInstance;
          component.overlaySettingsComponent = <any>{
            resetSettings() {},
          };

          jest.spyOn(component.overlaySettingsComponent, 'resetSettings').mockReturnValue();
          component.currentOverlay = null;
          component.activeDrawing = { id: 'test-revised-drawing-id', name: 'revised-drawing', numberText: 'B-200' } as Drawing;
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

          component.onShowOverlayClicked({ show: true, overlayId: '456' });

          expect(drawingCompareManager.setOverlayImage).toHaveBeenCalledWith({
            overlayDrawingPath: 'test-initial-drawing-path',
            overlayMatrix: { a: 6, b: 5, c: 4, d: 3, tx: 2, ty: 1 },
            invertOverlayMatrix: true,
            overlayColor: defaultData.overlaySettings.initialDrawingColor,
            activeColor: defaultData.overlaySettings.revisedDrawingColor,
            overlayOpacity: 1,
            activeOpacity: 0.65,
          });
          expect(drawingCompareManager.removeOverlayImage).not.toHaveBeenCalled();
          expect(component.currentOverlay).toEqual(expectedOverlay);
          expect(component.activeDrawingName).toEqual('B-200 - revised-drawing');
          expect(component.overlayDrawingName).toEqual('B-100 - initial-drawing');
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

          component.onShowOverlayClicked({ show: true, overlayId: '456' });

          expect(drawingCompareManager.setOverlayImage).toHaveBeenCalledWith({
            overlayDrawingPath: 'test-initial-drawing-path',
            overlayMatrix: Object({ a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 }),
            invertOverlayMatrix: false,
            overlayColor: defaultData.overlaySettings.initialDrawingColor,
            activeColor: defaultData.overlaySettings.revisedDrawingColor,
            overlayOpacity: 1,
            activeOpacity: 0.65,
          });
          expect(drawingCompareManager.removeOverlayImage).not.toHaveBeenCalled();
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

      component.onShowOverlayClicked({ show: false, overlayId: '456' });

      expect(drawingCompareManager.setOverlayImage).not.toHaveBeenCalled();
      expect(drawingCompareManager.removeOverlayImage).toHaveBeenCalledWith();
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

      component.onShowOverlayClicked({ show: true, overlayId: '789' });

      expect(drawingCompareManager.setOverlayImage).not.toHaveBeenCalled();
      expect(drawingCompareManager.removeOverlayImage).toHaveBeenCalled();
      expect(component.currentOverlay).toBeNull();
    });
  });

  describe('onDeleteClicked', () => {
    it('should delete the drawing overlay', () => {
      const fixture = TestBed.createComponent(DrawingCompareSidePanelComponent);
      const component = fixture.componentInstance;
      component.currentOverlay = null;
      component.selectedItem = <any>{ id: '456' };
      jest.spyOn(drawingCompareManager, 'removeOverlayImage');
      jest.spyOn(drawingsApiStub, 'deleteDrawingOverlay');

      component.onDeleteClicked();

      expect(drawingCompareManager.removeOverlayImage).not.toHaveBeenCalled();
      expect(drawingsApiStub.deleteDrawingOverlay).toHaveBeenCalledWith('456');
    });

    it('should first clear the overlay from the screen if currently being viewed before then deleting the drawing overlay', () => {
      const fixture = TestBed.createComponent(DrawingCompareSidePanelComponent);
      const component = fixture.componentInstance;
      component.activeDrawing = <any>{ id: '123' };
      component.currentOverlay = <any>{ id: '456' };
      component.selectedItem = <any>{ id: '456' };

      component.onDeleteClicked();

      expect(drawingCompareManager.removeOverlayImage).toHaveBeenCalled();
      expect(drawingsApiStub.deleteDrawingOverlay).toHaveBeenCalledWith('456');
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
    [
      {
        isOverlayImage: true,
        color: '#123456',
        transparency: 22,
        activeDrawingId: 'test-initial-drawing-id',
        expectedInititalDrawingColor: 'test-initial-color',
        expectedInitialDrawingTransparency: 85,
        expectedRevisedDrawingColor: '#123456',
        expectedRevisedDrawingTransparency: 22,
      },
      {
        isOverlayImage: false,
        color: '#123456',
        transparency: 22,
        activeDrawingId: 'test-initial-drawing-id',
        expectedInititalDrawingColor: '#123456',
        expectedInitialDrawingTransparency: 22,
        expectedRevisedDrawingColor: 'test-revised-color',
        expectedRevisedDrawingTransparency: 35,
      },
      {
        isOverlayImage: true,
        color: '#123456',
        transparency: 22,
        activeDrawingId: 'test-revised-drawing-id',
        expectedInititalDrawingColor: '#123456',
        expectedInitialDrawingTransparency: 22,
        expectedRevisedDrawingColor: 'test-revised-color',
        expectedRevisedDrawingTransparency: 35,
      },
      {
        isOverlayImage: false,
        color: '#123456',
        transparency: 22,
        activeDrawingId: 'test-revised-drawing-id',
        expectedInititalDrawingColor: 'test-initial-color',
        expectedInitialDrawingTransparency: 85,
        expectedRevisedDrawingColor: '#123456',
        expectedRevisedDrawingTransparency: 22,
      },
    ].forEach((testCase) => {
      it('should change the color and/or transparancy', () => {
        const fixture = TestBed.createComponent(DrawingCompareSidePanelComponent);
        const component = fixture.componentInstance;
        component.activeDrawing = <any>{ id: testCase.activeDrawingId };
        const currentOverlay = {
          id: '456',
          name: 'Test2',
          initialDrawingId: 'test-initial-drawing-id',
          initialDrawingPath: 'test-initial-drawing-path',
          revisedDrawingId: 'test-revised-drawing-id',
          revisedDrawingPath: 'test-revised-drawing-path',
          initialDrawingColor: 'test-initial-color',
          initialDrawingTransparency: 85,
          initialDrawingMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
          revisedDrawingColor: 'test-revised-color',
          revisedDrawingTransparency: 35,
          revisedDrawingMatrix: { a: 6, b: 5, c: 4, d: 3, tx: 2, ty: 1 },
        } as DrawingOverlay;

        component.currentOverlay = currentOverlay;
        component.overlaysForDrawing = [component.currentOverlay];

        component.onChangedOverlaySettings({
          isOverlayImage: testCase.isOverlayImage,
          color: testCase.color,
          transparency: testCase.transparency,
        });

        expect(component.currentOverlay.initialDrawingColor).toEqual(testCase.expectedInititalDrawingColor);
        expect(component.currentOverlay.initialDrawingTransparency).toEqual(
          testCase.expectedInitialDrawingTransparency
        );
        expect(component.currentOverlay.revisedDrawingColor).toEqual(testCase.expectedRevisedDrawingColor);
        expect(component.currentOverlay.revisedDrawingTransparency).toEqual(
          testCase.expectedRevisedDrawingTransparency
        );
        expect(drawingsApiStub.updateDrawingOverlay).toHaveBeenCalledWith(component.currentOverlay);
      });
    });

    it('should not change the color and/or transparancy if the event is falsy', () => {
      const fixture = TestBed.createComponent(DrawingCompareSidePanelComponent);
      const component = fixture.componentInstance;
      jest.spyOn(drawingsApiStub, 'updateDrawingOverlay');

      component.activeDrawing = <any>{ id: 'test-initial-drawing-id' };
      const currentOverlay = {
        id: '456',
        name: 'Test2',
        initialDrawingId: 'test-initial-drawing-id',
        initialDrawingPath: 'test-initial-drawing-path',
        revisedDrawingId: 'test-revised-drawing-id',
        revisedDrawingPath: 'test-revised-drawing-path',
        initialDrawingColor: 'test-initial-color',
        initialDrawingTransparency: 85,
        initialDrawingMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
        revisedDrawingColor: 'test-revised-color',
        revisedDrawingTransparency: 35,
        revisedDrawingMatrix: { a: 6, b: 5, c: 4, d: 3, tx: 2, ty: 1 },
      } as DrawingOverlay;

      component.currentOverlay = currentOverlay;
      component.overlaysForDrawing = [component.currentOverlay];

      component.onChangedOverlaySettings(undefined);

      expect(drawingsApiStub.updateDrawingOverlay).not.toHaveBeenCalled();
    });

    it('should call userSettingsApi.updateUserSettings with overlaySettings key and the overlay colors', () => {
      const fixture = TestBed.createComponent(DrawingCompareSidePanelComponent);
      const component = fixture.componentInstance;
      component.currentOverlay = {
        id: '1',
        initialDrawingId: '5678',
        revisedDrawingId: '9999',
        revisedDrawingColor: '#FF0000',
        initialDrawingColor: '#0000FF',
      } as DrawingOverlay;
      component.activeDrawing = { id: '5678' } as Drawing;
      component.overlaysForDrawing = [component.currentOverlay];

      component.onChangedOverlaySettings({ isOverlayImage: false, color: '#AA1122' });

      expect(userSettingsApi.updateUserSettings).toHaveBeenCalledWith('overlaySettings', {
        revisedDrawingColor: '#FF0000',
        initialDrawingColor: '#AA1122',
      });
    });

    it('should NOT call userSettingsApi.updateUserSettings when currentOverlay is null', () => {
      const fixture = TestBed.createComponent(DrawingCompareSidePanelComponent);
      const component = fixture.componentInstance;
      component.currentOverlay = null;

      component.onChangedOverlaySettings({ isOverlayImage: false, color: '#FF0000' });

      expect(userSettingsApi.updateUserSettings).not.toHaveBeenCalled();
    });
  });

  describe('setOverlayImageOnCanvas via userCompanySettings signal', () => {
    it('should use initialDrawingColor from userCompanySettings signal for overlay color when revised drawing is active', () => {
      sharedUserCompanySettingsApi.userCompanySettings = signal({
        ...defaultData,
        overlaySettings: { initialDrawingColor: '#AAAAAA', revisedDrawingColor: '#BBBBBB' },
      });

      const fixture = TestBed.createComponent(DrawingCompareSidePanelComponent);
      const component = fixture.componentInstance;

      const drawingOverlay = {
        id: 'overlay-1',
        initialDrawingId: '1111',
        revisedDrawingId: '5678',
        revisedDrawingPath: 'revised-path',
        initialDrawingPath: 'initial-path',
        revisedDrawingMatrix: null,
        initialDrawingMatrix: null,
        revisedDrawingTransparency: 0,
        initialDrawingTransparency: 0,
      } as DrawingOverlay;

      component.activeDrawing = { id: '5678' } as Drawing;
      component.setCurrentOverlay(drawingOverlay);

      expect(component.overlayDrawingColor).toBe('#AAAAAA');
      expect(component.activeDrawingColor).toBe('#BBBBBB');
    });

    it('should use revisedDrawingColor from userCompanySettings signal for overlay color when original drawing is active', () => {
      sharedUserCompanySettingsApi.userCompanySettings = signal({
        ...defaultData,
        overlaySettings: { initialDrawingColor: '#AAAAAA', revisedDrawingColor: '#BBBBBB' },
      });

      const fixture = TestBed.createComponent(DrawingCompareSidePanelComponent);
      const component = fixture.componentInstance;

      const drawingOverlay = {
        id: 'overlay-1',
        initialDrawingId: '5678',
        revisedDrawingId: '9999',
        revisedDrawingPath: 'revised-path',
        initialDrawingPath: 'initial-path',
        revisedDrawingMatrix: null,
        initialDrawingMatrix: null,
        revisedDrawingTransparency: 0,
        initialDrawingTransparency: 0,
      } as DrawingOverlay;

      component.activeDrawing = { id: '5678' } as Drawing;
      component.setCurrentOverlay(drawingOverlay);

      expect(component.overlayDrawingColor).toBe('#BBBBBB');
      expect(component.activeDrawingColor).toBe('#AAAAAA');
    });
  });

  describe('onSelectedItemChanged', () => {
    it('should set the selected item', () => {
      const fixture = TestBed.createComponent(DrawingCompareSidePanelComponent);
      const component = fixture.componentInstance;
      component.selectedItem = null;

      component.onSelectedItemChanged({ id: '12345' } as DrawingOverlay);

      expect(component.selectedItem).toEqual(<any>{ id: '12345' });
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
      const overlay1: DrawingOverlay = { name: 'first' } as DrawingOverlay;
      const overlay2: DrawingOverlay = { name: 'second' } as DrawingOverlay;
      const overlay3: DrawingOverlay = { name: 'third' } as DrawingOverlay;
      const overlayList = [overlay1, overlay2];

      let clone = component.cloneAndReplaceOverlay(overlayList, overlay2);

      expect(clone === overlay2).toBe(false);
      expect(clone.name).toBe(overlay2.name);
      expect(clone === overlayList[1]).toBe(true);

      clone = component.cloneAndReplaceOverlay(overlayList, overlay3);
      expect(clone === overlay3).toBe(true);
    });
  });
  describe('onRealignDrawingsClicked', () => {
    it('should emit realignClicked when realign drawings is clicked', () => {
      const fixture = TestBed.createComponent(DrawingCompareSidePanelComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      jest.spyOn(component.realignClicked, 'emit');
      component.onRealignDrawingsClicked();

      expect(component.realignClicked.emit).toHaveBeenCalled();
    });
  });
});
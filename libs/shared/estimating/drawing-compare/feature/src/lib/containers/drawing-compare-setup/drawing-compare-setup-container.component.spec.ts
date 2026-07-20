import { signal, TemplateRef, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DrawingCompareConfig } from '@hcworkspace/shared/estimating/annotations/model';
import { DrawingCompareFacade } from '@hcworkspace/shared/estimating/drawing-compare/data-access';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { Drawing, DrawingOverlay, StatusType } from '@hcworkspace/shared/estimating/drawings/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { SharedUserInterfaceMepSnackbarModule } from '@hcworkspace/shared/user-interface/mep-snackbar';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of, Subject } from 'rxjs';
import { DrawingCompareSidePanelComponent } from '../../components/compare-drawing-side-panel/compare-drawing-side-panel.component';
import { CompareDrawingsListComponent } from '../../components/compare-drawings-list/compare-drawings-list.component';
import { ScaleChangeNotificationPopUpComponent } from '../../components/scale-change-notification-pop-up/scale-change-notification-pop-up.component';
import { DrawingCompareSetupContainerComponent } from './drawing-compare-setup-container.component';

describe('DrawingCompareSetupContainerComponent ', () => {
  let component: DrawingCompareSetupContainerComponent;
  let drawingCompareFacade: DrawingCompareFacade;
  let drawingsApi: DrawingsApi;
  let estimatesApi: EstimatesApi;
  let sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi;
  let fixture: ComponentFixture<DrawingCompareSetupContainerComponent>;

  beforeEach(async () => {
    drawingCompareFacade = MockService(DrawingCompareFacade, {
      setDrawingCompareMode: jest.fn(),
      drawingCompareActivated: () => {},
      toggleNewVersionOverlay: () => {},
      toggleNewVersionToast: () => {},
      drawingCompareMode: signal<boolean>(false),
      drawingCompareConfig: signal<DrawingCompareConfig>(null),
      realignDrawingOverlay: signal<DrawingOverlay>(null),
      showNewVersionToast: signal<boolean>(false),
      hideDrawingCompareSidePanel: jest.fn(),
      showDrawingCompareSidePanel: jest.fn(),
      drawingComparePanelVisible: signal<boolean>(false),
      setActiveOverlay: jest.fn(),
    });

    estimatesApi = MockService(EstimatesApi, {
      selectedEstimateId$: EMPTY,
    });

    sharedGraphicalTakeoffApi = MockService(SharedGraphicalTakeoffApi, {
      setRightCanvasPanel: jest.fn(),
      closeRightCanvasPanel: jest.fn(),
      removeOverlayImage: jest.fn(),
    });

    drawingsApi = MockService(DrawingsApi, {
      allActiveAndInactiveDrawings$: EMPTY,
      isLoadDrawingsWithAnnotationsSuccess$: EMPTY,
      selectedDrawing$: EMPTY,
      getDrawingsWithAnnotations: jest.fn(),
      getDrawingOverlays: jest.fn(),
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
        DevextremeTestDoublesModule,
        SharedUserInterfaceMepSnackbarModule,
      ],
      declarations: [
        DrawingCompareSetupContainerComponent,
        MockComponent(CompareDrawingsListComponent),
        MockComponent(DrawingCompareSidePanelComponent),
        MockComponent(ScaleChangeNotificationPopUpComponent),
      ],
      providers: [
        { provide: DrawingCompareFacade, useValue: drawingCompareFacade },
        { provide: DrawingsApi, useValue: drawingsApi },
        { provide: EstimatesApi, useValue: estimatesApi },
        { provide: SharedGraphicalTakeoffApi, useValue: sharedGraphicalTakeoffApi },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = undefined;
    component = undefined;
  });

  function createComponent() {
    fixture = TestBed.createComponent(DrawingCompareSetupContainerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    return component;
  }

  it('should create', () => {
    expect(createComponent()).toBeTruthy();
  });

  describe('constructor', () => {
    it('should subscribe to allActiveAndInactiveDrawings$', () => {
      const drawings = [{ id: '1', name: 'Drawing 1' }] as Drawing[];
      drawingsApi.allActiveAndInactiveDrawings$ = of(drawings);

      createComponent();

      expect(component.allActiveAndInactiveDrawings).toEqual(drawings);
    });

    it('should subscribe to selectedEstimateId$', () => {
      const drawing = {
        id: '1',
        name: 'Drawing 1',
        status: StatusType.NewVersion,
      } as Drawing;
      estimatesApi.selectedEstimateId$ = of('1234');
      createComponent();

      expect(component.selectedEstimateId).toEqual('1234');
    });

    it('should subscribe to selectedDrawing$', () => {
      const drawing = {
        id: '1',
        name: 'Drawing 1',
        status: StatusType.NewVersion,
      } as Drawing;
      drawingsApi.selectedDrawing$ = of(drawing);
      jest.spyOn(drawingCompareFacade, 'toggleNewVersionOverlay');
      jest.spyOn(drawingCompareFacade, 'toggleNewVersionToast');

      createComponent();

      expect(component.activeDrawing).toEqual(drawing);
      expect(drawingCompareFacade.toggleNewVersionOverlay).toHaveBeenCalledWith(false);
      expect(drawingCompareFacade.toggleNewVersionToast).toHaveBeenCalledWith(true);
    });

    it('should get drawing overlays', () => {
      const selectedEstimate = new Subject<string>();
      estimatesApi.selectedEstimateId$ = selectedEstimate;

      createComponent();
      expect(drawingsApi.getDrawingOverlays).not.toHaveBeenCalled();

      selectedEstimate.next('selected-estimate-id');
      expect(drawingsApi.getDrawingOverlays).toHaveBeenCalledWith('selected-estimate-id');
    });

    it('should set the right canvas panel with drawing compare side panel', () => {
      const panelVisible = signal(false);
      (drawingCompareFacade as any).drawingComparePanelVisible = panelVisible;

      createComponent();

      panelVisible.set(true);
      fixture.detectChanges();

      expect(sharedGraphicalTakeoffApi.setRightCanvasPanel).toHaveBeenCalledWith(
        expect.objectContaining({
          id: 'drawingCompare',
          title: 'sharedDrawingCompareFeature.compareDrawingsSidePanel.title',
          templateRef: expect.any(TemplateRef),
          onClose: expect.any(Function),
        })
      );

      const onClose = (sharedGraphicalTakeoffApi.setRightCanvasPanel as jest.Mock).mock.calls[0][0].onClose;
      onClose();
      expect(drawingCompareFacade.hideDrawingCompareSidePanel).toHaveBeenCalled();
    });

    it('should not disable drawing compare mode or remove overlay when panel is replaced by another panel', () => {
      const panelVisible = signal(false);
      (drawingCompareFacade as any).drawingComparePanelVisible = panelVisible;

      createComponent();
      panelVisible.set(true);
      fixture.detectChanges();

      const onClose = (sharedGraphicalTakeoffApi.setRightCanvasPanel as jest.Mock).mock.calls[0][0].onClose;
      onClose(true);

      expect(drawingCompareFacade.setDrawingCompareMode).not.toHaveBeenCalled();
      expect(sharedGraphicalTakeoffApi.removeOverlayImage).not.toHaveBeenCalled();
    });

    it('should close the right canvas panel', () => {
      createComponent();

      expect(sharedGraphicalTakeoffApi.closeRightCanvasPanel).toHaveBeenCalledWith('drawingCompare');
    });
  });

  describe('ngOnDestroy', () => {
    it('should clear the active overlay when leaving the page', () => {
      createComponent();
      jest.spyOn(drawingCompareFacade, 'setActiveOverlay');

      component.ngOnDestroy();

      expect(drawingCompareFacade.setActiveOverlay).toHaveBeenCalledWith(null);
    });
  });

  describe('cancelDrawingCompareDialog', () => {
    it('should close the drawing list modal and cancel the selection on clicking on cancel button ', () => {
      jest.spyOn(drawingCompareFacade, 'setDrawingCompareMode');
      createComponent().cancelDrawingCompareDialog();

      expect(component.isDrawingCompareListDialogVisible).toBeFalsy();
      expect(component.revisedDrawingForCompare).toBeFalsy();
      expect(drawingCompareFacade.setDrawingCompareMode).toHaveBeenCalledWith(false);
    });
  });

  describe('compareDrawings()', () => {
    it('should close the drawing list modal', () => {
      createComponent().compareDrawings();
      expect(component.isDrawingCompareListDialogVisible).toBe(false);
    });

    it('should not start drawing compare process, if scales of original and revised drawing are not equal, and should notify user about changing scale', () => {
      createComponent();
      jest.spyOn(component, 'startDrawingCompare');
      component.activeDrawing = <any>{ id: 'abc', scaleId: '123' };
      component.revisedDrawingForCompare = <any>{ id: 'def', scaleId: '456' };
      component.compareDrawings();

      expect(component.showScaleChangeNotificationPopUp).toBeTruthy();
      expect(component.startDrawingCompare).not.toHaveBeenCalled();
    });

    it('should set the drawings config if original and revised drawing are selected', () => {
      createComponent();
      jest.spyOn(component.activateDrawingCompareMode, 'emit');
      jest.spyOn(drawingCompareFacade, 'drawingCompareActivated');
      component.activeDrawing = <any>{ id: 'abc' };
      component.revisedDrawingForCompare = <any>{ id: 'def' };
      const expected = {
        originalDrawing: component.activeDrawing,
        revisedDrawing: component.revisedDrawingForCompare,
        realignMode: false,
      };

      component.compareDrawings();

      expect(drawingCompareFacade.drawingCompareActivated).toHaveBeenCalledWith(expected);
      expect(component.activateDrawingCompareMode.emit).toHaveBeenCalled();
    });

    [
      { activeDrawing: null, revisedDrawing: <any>{ id: 'def' }, expected: false },
      { activeDrawing: <any>{ id: 'abc' }, revisedDrawing: null, expected: false },
      { activeDrawing: null, revisedDrawing: null, expected: false },
    ].forEach(({ activeDrawing, revisedDrawing, expected }) => {
      it(`should NOT emit the drawings config when activeDrawing is ${JSON.stringify(
        activeDrawing
      )} and reviseDrawing is ${JSON.stringify(revisedDrawing)}`, () => {
        createComponent();
        jest.spyOn(component.activateDrawingCompareMode, 'emit');
        component.activeDrawing = activeDrawing;
        component.revisedDrawingForCompare = revisedDrawing;

        component.compareDrawings();

        expect(component.activateDrawingCompareMode.emit).not.toHaveBeenCalled();
      });
    });
  });

  describe('compareDrawingButton', () => {
    it('should start comparison of drawings', fakeAsync(() => {
      createComponent();
      jest.spyOn(component, 'compareDrawings');
      component.revisedDrawingForCompare = <any>{ id: '2', name: 'revised' };
      component.isDrawingCompareListDialogVisible = true;
      fixture.detectChanges();
      const button = fixture.debugElement.query(By.css('#compareDrawingButton'));
      button.triggerEventHandler('click', null);
      tick();

      expect(component.compareDrawings).toHaveBeenCalled();
    }));
  });

  describe('New version toast', () => {
    it('should show when showNewVersionToast is true', () => {
      drawingCompareFacade.showNewVersionToast = signal(true);

      createComponent();

      const snackbarElement = fixture.debugElement.query(By.css('#newVersionSnackbar'));
      expect(snackbarElement).toBeTruthy();
    });

    it('should NOT show when showNewVersionToast is false', () => {
      drawingCompareFacade.showNewVersionToast = signal(false);

      createComponent();

      const snackbarElement = fixture.debugElement.query(By.css('#newVersionSnackbar'));
      expect(snackbarElement).toBeFalsy();
    });

    it('should close when closeContext is selected', () => {
      drawingCompareFacade.showNewVersionToast = signal(false);
      createComponent();

      component.closeContext();

      const snackbarElement = fixture.debugElement.query(By.css('#newVersionSnackbar'));
      expect(snackbarElement).toBeFalsy();
    });
  });

  describe('onCompareDrawingClicked', () => {
    it('should call showDrawingCompareDrawingListDialog', () => {
      createComponent();
      jest.spyOn(component, 'showDrawingCompareDrawingListDialog');

      component.onCompareDrawingClicked();

      expect(component.showDrawingCompareDrawingListDialog).toHaveBeenCalled();
    });
  });

  describe('onDrawingComparePanelCancelled', () => {
    it('should close the drawing compare panel', () => {
      createComponent();

      jest.spyOn(drawingCompareFacade, 'setDrawingCompareMode');

      component.onDrawingComparePanelCancelled();

      expect(drawingCompareFacade.setDrawingCompareMode).toHaveBeenCalledWith(false);
    });
  });

  describe('onDrawingSelectedToCompare', () => {
    it('should enable the "Compare" button', () => {
      const expected = <any>{ id: 'id1', name: 'ABC', order: 1, isDigitalDrawing: true };
      createComponent().onDrawingSelectedToCompare(expected);
      expect(component.revisedDrawingForCompare).toEqual(expected);
    });
  });

  describe('onNewVersionOverlayCompare', () => {
    it('should hide the toast, set drawing compare mode to true, and toggle the new version overlay', () => {
      createComponent();

      jest.spyOn(drawingCompareFacade, 'toggleNewVersionToast');
      jest.spyOn(drawingCompareFacade, 'setDrawingCompareMode');
      jest.spyOn(drawingCompareFacade, 'toggleNewVersionOverlay');

      component.onNewVersionOverlayCompare();
      fixture.detectChanges();

      expect(drawingCompareFacade.toggleNewVersionToast).toHaveBeenCalledWith(false);
      expect(drawingCompareFacade.setDrawingCompareMode).toHaveBeenCalledWith(true);
      expect(drawingCompareFacade.toggleNewVersionOverlay).toHaveBeenCalledWith(true);
    });
  });

  describe('onScaleChangeNotificationOk', () => {
    it('should close the scale change notification popup', () => {
      createComponent();

      component.onScaleChangeNotificationOk();

      expect(component.showScaleChangeNotificationPopUp).toBeFalsy();
    });

    it('should start the drawing compare process', () => {
      createComponent();
      jest.spyOn(component, 'startDrawingCompare');

      component.onScaleChangeNotificationOk();

      expect(component.startDrawingCompare).toHaveBeenCalled();
    });
  });

  describe('onScaleChangeNotificationCancelled', () => {
    it('should close the notification pop up', () => {
      createComponent().onScaleChangeNotificationCancelled();

      expect(component.showScaleChangeNotificationPopUp).toBeFalsy();
    });
  });

  describe('realignDrawings', () => {
    it('should set the drawings config and realignMode', () => {
      const overlay = {
        initialDrawingId: 'abc',
        revisedDrawingId: 'def',
      } as DrawingOverlay;

      drawingCompareFacade.realignDrawingOverlay = signal(overlay);

      createComponent();
      jest.spyOn(component.activateDrawingCompareMode, 'emit');
      jest.spyOn(drawingCompareFacade, 'drawingCompareActivated');

      const drawing1 = {
        id: 'abc',
        scaleId: '123',
      } as Drawing;

      const drawing2 = {
        id: 'def',
        scaleId: '456',
      } as Drawing;

      const drawing3 = {
        id: 'test',
        scaleId: '789',
      } as Drawing;

      const expected = {
        originalDrawing: drawing1,
        revisedDrawing: drawing2,
        realignMode: true,
      };

      component.allActiveAndInactiveDrawings = [drawing1, drawing2, drawing3];
      component.realignDrawings();

      expect(drawingCompareFacade.drawingCompareActivated).toHaveBeenCalledWith(expected);
      expect(component.activateDrawingCompareMode.emit).toHaveBeenCalled();
    });
  });

  describe('showDrawingCompareDrawingListDialog()', () => {
    it('should update the list of drawings with correct values for hasAnnotations', () => {
      estimatesApi.selectedEstimateId$ = of('est1');
      createComponent();
      drawingsApi.isLoadDrawingsWithAnnotationsSuccess$ = of(false);
      jest.spyOn(drawingsApi, 'getDrawingsWithAnnotations');

      component.showDrawingCompareDrawingListDialog();

      expect(drawingsApi.getDrawingsWithAnnotations).toHaveBeenCalledWith('est1');
    });

    it('should open the popup and close the drawing compare slider panel if open', () => {
      drawingsApi.isLoadDrawingsWithAnnotationsSuccess$ = of(true);

      createComponent();
      component.isDrawingCompareListDialogVisible = false;
      jest.spyOn(drawingCompareFacade, 'toggleNewVersionOverlay');

      component.showDrawingCompareDrawingListDialog();
      fixture.detectChanges();

      expect(drawingCompareFacade.toggleNewVersionOverlay).toHaveBeenCalledWith(false);
      expect(component.isDrawingCompareListDialogVisible).toBe(true);
    });

    it('should NOT open the popup if fetching drawings with annotations fails', () => {
      drawingsApi.isLoadDrawingsWithAnnotationsSuccess$ = of(false);

      createComponent();
      component.isDrawingCompareListDialogVisible = false;
      jest.spyOn(drawingCompareFacade, 'setDrawingCompareMode');
      jest.spyOn(drawingCompareFacade, 'toggleNewVersionOverlay');

      component.showDrawingCompareDrawingListDialog();
      fixture.detectChanges();

      expect(drawingCompareFacade.toggleNewVersionOverlay).not.toHaveBeenCalled();
      expect(component.isDrawingCompareListDialogVisible).toBe(false);
    });
  });
});

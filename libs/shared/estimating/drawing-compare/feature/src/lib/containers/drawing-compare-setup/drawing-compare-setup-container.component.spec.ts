import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { CanvasManager } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { ToolsProvider } from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { DrawingCompareSetupContainerComponent  } from './drawing-compare-setup-container.component';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { Drawing, DrawingOverlay } from '@hcworkspace/shared/estimating/drawings/model';
import { DrawingCompareApi } from '@hcworkspace/shared/estimating/drawing-compare/api';
import { CanvasCommand } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { ScaleChangeNotificationPopUpComponent } from '../../components/scale-change-notification-pop-up/scale-change-notification-pop-up.component';
import { DrawingCompareSidePanelComponent } from '../../components/compare-drawing-side-panel/compare-drawing-side-panel.component';
import { SharedUserInterfaceMepSnackbarModule } from '@hcworkspace/shared/user-interface/mep-snackbar';
import { By } from '@angular/platform-browser';
import { CompareDrawingsListComponent } from '../../components/compare-drawings-list/compare-drawings-list.component';


describe('DrawingCompareSetupContainerComponent ', () => {
  let component: DrawingCompareSetupContainerComponent ;
  let canvasManager: CanvasManager;
  let drawingCompareApi: DrawingCompareApi;
  let drawingsApi: DrawingsApi;
  let fixture: ComponentFixture<DrawingCompareSetupContainerComponent>;
  let toolsProvider: ToolsProvider;

  beforeEach(async () => {
    canvasManager = {
      setDrawingCompareMode() {},
    } as any;

    drawingCompareApi = MockService(DrawingCompareApi, {
      showDrawingCompareSidePanel$: EMPTY,
      showNewVersionToast$: EMPTY,
      toggleDrawingCompareSidePanel: () => {},
      toggleNewVersionOverlay: () => {},
      toggleNewVersionToast: () => {},
    });

    drawingsApi = MockService(DrawingsApi, {
      allActiveAndInactiveDrawings$: EMPTY,
      isLoadDrawingsWithAnnotationsSuccess$: EMPTY,
      getDrawingsWithAnnotations: jest.fn(),
    });

    toolsProvider = MockService(ToolsProvider, {
      drawingCompare: { id: 'canvasDrawingCompare' } as CanvasCommand,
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
        { provide: CanvasManager, useValue: canvasManager },
        { provide: DrawingCompareApi, useValue: drawingCompareApi },
        { provide: DrawingsApi, useValue: drawingsApi },
        { provide: ToolsProvider, useValue: toolsProvider },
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

  it('should subscribe to allActiveAndInactiveDrawings$', () => {
    const drawings = [{ id: '1', name: 'Drawing 1' }] as Drawing[];
    drawingsApi.allActiveAndInactiveDrawings$ = of(drawings);

    createComponent();

    expect(component.allActiveAndInactiveDrawings).toEqual(drawings);
  });

  it('should subscribe to showDrawingCompareSidePanel$', () => {
    drawingCompareApi.showDrawingCompareSidePanel$ = of(true);

    createComponent();

    expect(component.showDrawingCompareSidePanel).toBe(true);
  });

  it('should subscribe to showNewVersionToast$', () => {
    drawingCompareApi.showNewVersionToast$ = of(true);

    createComponent();

    expect(component.newVersionToast).toBe(true);
  });

  describe('cancelDrawingCompareDialog', () => {
    it('should close the drawing list modal and cancel the selection on clicking on cancel button ', () => {
      jest.spyOn(canvasManager, 'setDrawingCompareMode');
      createComponent().cancelDrawingCompareDialog();


      expect(component.isDrawingCompareListDialogVisible).toBeFalsy();
      expect(component.revisedDrawingForCompare).toBeFalsy();
      expect(canvasManager.setDrawingCompareMode).toHaveBeenCalledWith(false);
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

    it('should emit the drawings config if original and revised drawing are selected', () => {
      createComponent();
      jest.spyOn(component.activateDrawingCompareMode, 'emit');
      component.activeDrawing = <any>{ id: 'abc' };
      component.revisedDrawingForCompare = <any>{ id: 'def' };
      const expected = {
        originalDrawing: component.activeDrawing,
        revisedDrawing: component.revisedDrawingForCompare,
        realignMode: false,
      };

      component.compareDrawings();

      expect(component.activateDrawingCompareMode.emit).toHaveBeenCalledWith(expected);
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

  describe ('compareDrawingButton', () => {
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
    it('should show when newVersionToast is true', () => {
      drawingCompareApi.showNewVersionToast$ = of(true);

      createComponent();

      expect(component.newVersionToast).toEqual(true);
      const snackbarElement = fixture.debugElement.query(By.css('#newVersionSnackbar'));
      expect(snackbarElement).toBeTruthy();
    });

    it('should NOT show when newVersionToast is false', () => {
      drawingCompareApi.showNewVersionToast$ = of(false);

      createComponent();

      expect(component.newVersionToast).toEqual(false);
      const snackbarElement = fixture.debugElement.query(By.css('#newVersionSnackbar'));
      expect(snackbarElement).toBeFalsy();
    });

    it('should close when closeContext is selected', () => {
      drawingCompareApi.showNewVersionToast$ = of(false);
      createComponent();

      component.closeContext();

      expect(component.newVersionToast).toEqual(false);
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
    it('should close the drawing compare panel and NOT emit processCommand if toolbarClicked is true', () => {
      createComponent();
      component.showDrawingCompareSidePanel = true;

      jest.spyOn(component.processCommand, 'emit');

      component.onDrawingComparePanelCancelled(true);

      expect(component.processCommand.emit).not.toHaveBeenCalled();
    });

    it('should close the drawing compare panel and emit processCommand if toolbarClicked is false', () => {
      createComponent();
      component.showDrawingCompareSidePanel = true;

      jest.spyOn(component.processCommand, 'emit');

      component.onDrawingComparePanelCancelled();

      expect(component.processCommand.emit).toHaveBeenCalledWith({
        commandArgs: false,
        id: 'canvasDrawingCompare',
      });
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
    it('should emit toolSelected and toggle the new version overlay', () => {
      createComponent();
      const command = { ...toolsProvider.drawingCompare };

      jest.spyOn(drawingCompareApi, 'toggleNewVersionOverlay');
      jest.spyOn(component.toolSelected, 'emit');

      component.onNewVersionOverlayCompare();
      fixture.detectChanges();

      expect(component.toolSelected.emit).toHaveBeenCalledWith(command);
      expect(drawingCompareApi.toggleNewVersionOverlay).toHaveBeenCalledWith(true);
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
    it('should emit the drawings config and realignMode', () => {
      createComponent();
      jest.spyOn(component.activateDrawingCompareMode, 'emit');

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

      const overlay = {
        initialDrawingId: 'abc',
        revisedDrawingId: 'def',
      } as DrawingOverlay;

      const expected = {
        originalDrawing: drawing1,
        revisedDrawing: drawing2,
        realignMode: true,
      };

      component.allActiveAndInactiveDrawings = [drawing1, drawing2, drawing3];
      component.realignDrawings(overlay);

      expect(component.activateDrawingCompareMode.emit).toHaveBeenCalledWith(expected);
    });
  });

  describe('showDrawingCompareDrawingListDialog()', () => {
    it('should update the list of drawings with correct values for hasAnnotations', () => {
      createComponent();
      component.selectedEstimateId = 'est1';
      drawingsApi.isLoadDrawingsWithAnnotationsSuccess$ = of(false);
      jest.spyOn(drawingsApi, 'getDrawingsWithAnnotations');

      component.showDrawingCompareDrawingListDialog();

      expect(drawingsApi.getDrawingsWithAnnotations).toHaveBeenCalledWith('est1');
    });

    it('should open the popup and close the drawing compare slider panel if open', () => {
      drawingsApi.isLoadDrawingsWithAnnotationsSuccess$ = of(true);

      createComponent();
      component.isDrawingCompareListDialogVisible = false;
      component.showDrawingCompareSidePanel = true;
      jest.spyOn(drawingCompareApi, 'toggleDrawingCompareSidePanel');
      jest.spyOn(drawingCompareApi, 'toggleNewVersionOverlay');

      component.showDrawingCompareDrawingListDialog();
      fixture.detectChanges();

      expect(drawingCompareApi.toggleDrawingCompareSidePanel).toHaveBeenCalledWith(false);
      expect(drawingCompareApi.toggleNewVersionOverlay).toHaveBeenCalledWith(false);
      expect(component.isDrawingCompareListDialogVisible).toBe(true);
    });

    it('should NOT open the popup if fetching drawings with annotations fails', () => {
      drawingsApi.isLoadDrawingsWithAnnotationsSuccess$ = of(false);

      createComponent();
      component.isDrawingCompareListDialogVisible = false;
      component.showDrawingCompareSidePanel = false;
      jest.spyOn(drawingCompareApi, 'toggleDrawingCompareSidePanel');
      jest.spyOn(drawingCompareApi, 'toggleNewVersionOverlay');

      component.showDrawingCompareDrawingListDialog();
      fixture.detectChanges();

      expect(drawingCompareApi.toggleDrawingCompareSidePanel).not.toHaveBeenCalled();
      expect(drawingCompareApi.toggleNewVersionOverlay).not.toHaveBeenCalled();
      expect(component.isDrawingCompareListDialogVisible).toBe(false);
    });
  });
});

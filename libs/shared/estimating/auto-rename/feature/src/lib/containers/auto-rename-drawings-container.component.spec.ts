import { signal, TemplateRef, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { AutoRenameDrawingsContainerFacade } from '@hcworkspace/shared/estimating/auto-rename/data-access';
import { SnapshotMode } from '@hcworkspace/shared/estimating/auto-rename/model';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { CanvasToolSource, patternSearchToolName } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { SnackbarComponent } from '@hcworkspace/shared/user-interface/mep-snackbar';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { DxPopupComponent } from 'devextreme-angular';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { AutoRenameDrawingsSelectionComponent } from '../components/auto-rename-drawings-selection/auto-rename-drawings-selection.component';
import { AutoRenameSnapshotSelectionPanelComponent } from '../components/auto-rename-snapshot-selection-panel/auto-rename-snapshot-selection-panel.component';
import { DrawingsRenameReviewPopupComponent } from '../components/drawings-rename-review-popup/drawings-rename-review-popup.component';
import { AutoRenameDrawingsContainerComponent } from './auto-rename-drawings-containter.component';

describe('AutoRenameDrawingsContainerComponent', () => {
  let autoRenameDrawingsContainerFacade: AutoRenameDrawingsContainerFacade;
  let sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi;
  let component: AutoRenameDrawingsContainerComponent;
  let fixture: ComponentFixture<AutoRenameDrawingsContainerComponent>;

  beforeEach(async () => {
    jest.clearAllMocks();

    autoRenameDrawingsContainerFacade = MockService(AutoRenameDrawingsContainerFacade, {
      get isSnapshotSelectionPanelOpen() {
        return signal(undefined);
      },
      get snapshotSelectionPanelClosed() {
        return signal(undefined);
      },
      activeSnapshotMode$: EMPTY,
      isDrawingsSelectionPopupOpen$: EMPTY,
    });

    sharedGraphicalTakeoffApi = MockService(SharedGraphicalTakeoffApi, {
      setCanvasTool: jest.fn().mockName('setCanvasTool'),
      setRightCanvasPanel: jest.fn().mockName('setRightCanvasPanel'),
      cancelRun: jest.fn().mockName('cancelRun'),
      get closeRightCanvasPanel() {
        return signal(undefined);
      },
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
      ],
      declarations: [
        AutoRenameDrawingsContainerComponent,
        MockComponent(AutoRenameSnapshotSelectionPanelComponent),
        MockComponent(AutoRenameDrawingsSelectionComponent),
        MockComponent(DrawingsRenameReviewPopupComponent),
        MockComponent(SnackbarComponent),
      ],
      providers: [
        {
          provide: SharedGraphicalTakeoffApi,
          useValue: sharedGraphicalTakeoffApi,
        },
        provideZoneChangeDetection(),
      ],
    })
      .overrideComponent(AutoRenameDrawingsContainerComponent, {
        set: {
          providers: [
            {
              provide: AutoRenameDrawingsContainerFacade,
              useValue: autoRenameDrawingsContainerFacade,
            },
          ],
        },
      })
      .compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(AutoRenameDrawingsContainerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    return component;
  }

  it('should create', () => {
    expect(createComponent()).toBeTruthy();
  });

  describe('Active snapshot mode', () => {
    it('should activate auto rename drawing tool when snapshot mode is DrawingName', () => {
      autoRenameDrawingsContainerFacade.activeSnapshotMode$ = of(SnapshotMode.DrawingName);
      createComponent();

      expect(sharedGraphicalTakeoffApi.setCanvasTool).toHaveBeenCalledWith(
        {
          name: patternSearchToolName,
          source: CanvasToolSource.autoRenameDrawing,
        },
        false
      );
    });

    it('should activate auto rename drawing tool when snapshot mode is SheetNumber', () => {
      autoRenameDrawingsContainerFacade.activeSnapshotMode$ = of(SnapshotMode.SheetNumber);
      createComponent();

      expect(sharedGraphicalTakeoffApi.setCanvasTool).toHaveBeenCalledWith(
        {
          name: patternSearchToolName,
          source: CanvasToolSource.autoRenameDrawing,
        },
        false
      );
    });

    it('should reset active tool when snapshot mode is not DrawingName or SheetNumber', () => {
      autoRenameDrawingsContainerFacade.activeSnapshotMode$ = of(undefined);
      createComponent();

      expect(sharedGraphicalTakeoffApi.cancelRun).toHaveBeenCalled();
    });
  });

  describe('Drawings selection popup component', () => {
    describe('configuration', () => {
      let drawingsSelectionPopupComponent: DxPopupComponent;
      beforeEach(() => {
        autoRenameDrawingsContainerFacade.isDrawingsSelectionPopupOpen$ = of(true);
        const fixture = TestBed.createComponent(AutoRenameDrawingsContainerComponent);
        fixture.detectChanges();

        drawingsSelectionPopupComponent = fixture.debugElement.query(By.directive(DxPopupComponent))
          .componentInstance as DxPopupComponent;
      });

      it('should set the height as auto', () => {
        expect(drawingsSelectionPopupComponent.height).toEqual('auto');
      });

      it('should set the width', () => {
        expect(drawingsSelectionPopupComponent.width).toEqual('800px');
      });

      it('should show popup title', () => {
        expect(drawingsSelectionPopupComponent.showTitle).toBeTruthy();
      });

      it('should not enable the dragging', () => {
        expect(drawingsSelectionPopupComponent.dragEnabled).toBeFalsy();
      });

      it('should enable the shading', () => {
        expect(drawingsSelectionPopupComponent.shading).toBeTruthy();
      });

      it('should not enable the hiding when click out of popup', () => {
        expect(drawingsSelectionPopupComponent.hideOnOutsideClick).toBeFalsy();
      });

      it('should not show the close button', () => {
        expect(drawingsSelectionPopupComponent.showCloseButton).toBeFalsy();
      });

      it('should set drawings selection popup visible is true', () => {
        expect(drawingsSelectionPopupComponent.visible).toBeTruthy();
      });
    });

    it('should not show drawings popup when snapshot selection is not completed', () => {
      autoRenameDrawingsContainerFacade.isDrawingsSelectionPopupOpen$ = of(false);
      const fixture = TestBed.createComponent(AutoRenameDrawingsContainerComponent);
      fixture.detectChanges();

      const drawingsSelectionPopupComponent = fixture.debugElement.query(By.directive(DxPopupComponent));

      expect(drawingsSelectionPopupComponent).toBeNull();
    });
  });

  describe('Snapshot selection snackbar', () => {
    it('should show drawing name snapshot selection snackbar', () => {
      autoRenameDrawingsContainerFacade.activeSnapshotMode$ = of(SnapshotMode.DrawingName);
      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate').mockImplementation((key) => {
        if (key === 'sharedAutoRenameFeature.selectSnapshot.toast.drawingNameContent') {
          return 'drawingNameContent';
        } else if (key === 'sharedAutoRenameFeature.selectSnapshot.toast.cancelButton') {
          return 'cancel';
        }
      });
      const fixture = TestBed.createComponent(AutoRenameDrawingsContainerComponent);
      fixture.detectChanges();

      const snapshotSelectionSnackbar = fixture.debugElement
        .query(By.directive(SnackbarComponent))
        .injector.get(SnackbarComponent);

      expect(snapshotSelectionSnackbar.config).toEqual({
        id: 'AutoRenameSnapshotSelection',
        content: 'drawingNameContent',
        type: 'snack-info',
        cancelBtnText: 'cancel',
      });
    });

    it('should show sheet number snapshot selection snackbar', () => {
      autoRenameDrawingsContainerFacade.activeSnapshotMode$ = of(SnapshotMode.SheetNumber);
      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate').mockImplementation((key) => {
        if (key === 'sharedAutoRenameFeature.selectSnapshot.toast.sheetNumberContent') {
          return 'sheetNumberContent';
        } else if (key === 'sharedAutoRenameFeature.selectSnapshot.toast.cancelButton') {
          return 'cancel';
        }
      });
      const fixture = TestBed.createComponent(AutoRenameDrawingsContainerComponent);
      fixture.detectChanges();

      const snapshotSelectionSnackbar = fixture.debugElement
        .query(By.directive(SnackbarComponent))
        .injector.get(SnackbarComponent);

      expect(snapshotSelectionSnackbar.config).toEqual({
        id: 'AutoRenameSnapshotSelection',
        content: 'sheetNumberContent',
        type: 'snack-info',
        cancelBtnText: 'cancel',
      });
    });

    it('should emit an event when snackbar cancel clicked', () => {
      autoRenameDrawingsContainerFacade.activeSnapshotMode$ = of(SnapshotMode.SheetNumber);
      jest.spyOn(autoRenameDrawingsContainerFacade, 'snapshotSelectionSnackbarCancelClicked');
      const fixture = TestBed.createComponent(AutoRenameDrawingsContainerComponent);
      fixture.detectChanges();

      const snapshotSelectionSnackbar = fixture.debugElement
        .query(By.directive(SnackbarComponent))
        .injector.get(SnackbarComponent);
      snapshotSelectionSnackbar.snackbarCancel.emit();

      expect(autoRenameDrawingsContainerFacade.snapshotSelectionSnackbarCancelClicked).toHaveBeenCalled();
    });

    it('should not show snackbar when not active snapshot selection', () => {
      autoRenameDrawingsContainerFacade.activeSnapshotMode$ = of(undefined);
      const fixture = TestBed.createComponent(AutoRenameDrawingsContainerComponent);
      fixture.detectChanges();

      const snapshotSelectionSnackbar = fixture.debugElement.query(By.directive(SnackbarComponent));
      expect(snapshotSelectionSnackbar).toBeNull();
    });
  });

  describe('SnapshotSelectionPanel is Open', () => {
    it('should show snapshot selection panel when snapshot selection panel is open', () => {
      const isSnapshotSelectionPanelOpen = signal(false);
      jest
        .spyOn(autoRenameDrawingsContainerFacade, 'isSnapshotSelectionPanelOpen')
        .mockImplementation(isSnapshotSelectionPanelOpen);
      jest.spyOn(autoRenameDrawingsContainerFacade, 'snapshotSelectionPanelClosed').mockImplementation();
      const rightCanvasPanelSpy = jest.spyOn(sharedGraphicalTakeoffApi, 'setRightCanvasPanel').mockImplementation();

      createComponent();

      isSnapshotSelectionPanelOpen.set(true);
      fixture.detectChanges();

      expect(rightCanvasPanelSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          id: 'autoRename',
          title: 'sharedAutoRenameFeature.autoRenameSnapshotSelectionPanel.title',
          templateRef: expect.any(TemplateRef),
          onClose: expect.any(Function),
        })
      );

      const onClose = (sharedGraphicalTakeoffApi.setRightCanvasPanel as jest.Mock).mock.calls[0][0].onClose;
      onClose();
      expect(autoRenameDrawingsContainerFacade.snapshotSelectionPanelClosed).toHaveBeenCalled();
    });

    it('should not show snapshot selection panel when snapshot selection panel is not open', () => {
      jest.spyOn(autoRenameDrawingsContainerFacade, 'isSnapshotSelectionPanelOpen').mockImplementation(() => false);
      const rightCanvasPanelSpy = jest.spyOn(sharedGraphicalTakeoffApi, 'closeRightCanvasPanel');
      const fixture = TestBed.createComponent(AutoRenameDrawingsContainerComponent);
      fixture.detectChanges();

      expect(rightCanvasPanelSpy).toHaveBeenCalledWith('autoRename');
    });
  });

  it('should emit event when component is destroyed', () => {
    jest.spyOn(autoRenameDrawingsContainerFacade, 'destroyed');

    createComponent().ngOnDestroy();

    expect(autoRenameDrawingsContainerFacade.destroyed).toHaveBeenCalled();
  });
});

import { TestBed, waitForAsync } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { By } from '@angular/platform-browser';
import { of } from 'rxjs';
import { MockComponent, MockService } from 'ng-mocks';
import {
  SliderPanelComponent,
  SliderPanelTestDoubleComponent,
} from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { AutoRenameSnapshotSelectionFacade } from '@hcworkspace/shared/estimating/auto-rename/data-access';
import { AutoRenameSelectionPreviewComponent } from '../auto-rename-selection-preview/auto-rename-selection-preview.component';
import { DrawingAutoRenameSidePanelComponent } from './auto-rename-drawing-side-panel.component';

describe('DrawingAutoRenameSidePanelComponent', () => {
  beforeEach(waitForAsync(() => {
    const autoRenameSnapshotSelectionFacadeStub = MockService(AutoRenameSnapshotSelectionFacade);
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [
        DrawingAutoRenameSidePanelComponent,
        SliderPanelTestDoubleComponent,
        MockComponent(AutoRenameSelectionPreviewComponent),
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        {
          provide: AutoRenameSnapshotSelectionFacade,
          useFactory: () => autoRenameSnapshotSelectionFacadeStub,
        },
      ],
    }).compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(DrawingAutoRenameSidePanelComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  describe('Snapshot Selection Side Panel Configuration', () => {
    let snapshotSelectionSidePanel: SliderPanelComponent;
    let autoRenameSnapshotSelectionFacade: AutoRenameSnapshotSelectionFacade;
    beforeEach(() => {
      autoRenameSnapshotSelectionFacade = TestBed.inject(AutoRenameSnapshotSelectionFacade);
      autoRenameSnapshotSelectionFacade.isPanelOpen$ = of(true);
      const fixture = TestBed.createComponent(DrawingAutoRenameSidePanelComponent);
      fixture.detectChanges();
      snapshotSelectionSidePanel = fixture.debugElement
        .query(By.directive(SliderPanelComponent))
        .injector.get(SliderPanelComponent);
    });

    it('should open snapshot selection side panel ', () => {
      expect(snapshotSelectionSidePanel.isOpen).toBeTruthy();
    });

    it('should set trab focus as false', () => {
      expect(snapshotSelectionSidePanel.canTrapFocus).toBeFalsy();
    });

    it('should set height', () => {
      expect(snapshotSelectionSidePanel.panelHeight).toEqual('calc(100% - 103px)');
    });

    it('should set top position', () => {
      expect(snapshotSelectionSidePanel.panelTopPosition).toEqual('103px');
    });

    it('should set width', () => {
      expect(snapshotSelectionSidePanel.panelWidth).toEqual('382');
    });

    it('should set direction to right', () => {
      expect(snapshotSelectionSidePanel.slideDirection).toEqual('right');
    });

    it('should show close button', () => {
      expect(snapshotSelectionSidePanel.showCloseBtn).toBeTruthy();
    });

    it('should not hide header section of the panel', () => {
      expect(snapshotSelectionSidePanel.isHeaderHidden).toBeFalsy();
    });

    it('should not hide footer section of the panel', () => {
      expect(snapshotSelectionSidePanel.isFooterHidden).toBeFalsy();
    });

    it('should cancel auto rename process when panel close button is clicked', () => {
      spyOn(autoRenameSnapshotSelectionFacade, 'cancelClicked');

      snapshotSelectionSidePanel.close.emit();

      expect(autoRenameSnapshotSelectionFacade.cancelClicked).toHaveBeenCalled();
    });
  });

  describe('Drawing name snapshot selection preview', () => {
    it('should set the image url to show drawing name selection preview', () => {
      const autoRenameSnapshotSelectionFacade = TestBed.inject(AutoRenameSnapshotSelectionFacade);
      autoRenameSnapshotSelectionFacade.isPanelOpen$ = of(true);
      autoRenameSnapshotSelectionFacade.drawingNameSnapshotImageUrl$ = of('url');

      const fixture = TestBed.createComponent(DrawingAutoRenameSidePanelComponent);
      fixture.detectChanges();

      const drawingNameSnapshotSelectionPreview = fixture.debugElement
        .queryAll(By.directive(AutoRenameSelectionPreviewComponent))
        .map((component) => component.injector.get(AutoRenameSelectionPreviewComponent))[0];
      expect(drawingNameSnapshotSelectionPreview.snapshotImageURL).toEqual('url');
    });

    it('should highlight the selection preview panel as selected', () => {
      const autoRenameSnapshotSelectionFacade = TestBed.inject(AutoRenameSnapshotSelectionFacade);
      autoRenameSnapshotSelectionFacade.isPanelOpen$ = of(true);
      autoRenameSnapshotSelectionFacade.isDrawingNameSnapshotAreaSelected$ = of(true);

      const fixture = TestBed.createComponent(DrawingAutoRenameSidePanelComponent);
      fixture.detectChanges();

      const drawingNameSnapshotSelectionPreview = fixture.debugElement
        .queryAll(By.directive(AutoRenameSelectionPreviewComponent))
        .map((component) => component.injector.get(AutoRenameSelectionPreviewComponent))[0];
      expect(drawingNameSnapshotSelectionPreview.isSnapshotAreaSelected).toBeTruthy();
    });

    it('should emit event when drawing name preview panel is selected', () => {
      const autoRenameSnapshotSelectionFacade = TestBed.inject(AutoRenameSnapshotSelectionFacade);
      autoRenameSnapshotSelectionFacade.isPanelOpen$ = of(true);
      spyOn(autoRenameSnapshotSelectionFacade, 'drawingNameSnapshotAreaSelected');
      const fixture = TestBed.createComponent(DrawingAutoRenameSidePanelComponent);
      fixture.detectChanges();

      const drawingNameSnapshotSelectionPreview = fixture.debugElement
        .queryAll(By.directive(AutoRenameSelectionPreviewComponent))
        .map((component) => component.injector.get(AutoRenameSelectionPreviewComponent))[0];
      drawingNameSnapshotSelectionPreview.snapshotAreaSelected.emit();

      expect(autoRenameSnapshotSelectionFacade.drawingNameSnapshotAreaSelected).toHaveBeenCalled();
    });
  });

  describe('Snapshot Selection Side Panel Footer', () => {
    it('should cancel auto rename process when cancel button is clicked', () => {
      const autoRenameSnapshotSelectionFacade = TestBed.inject(AutoRenameSnapshotSelectionFacade);
      autoRenameSnapshotSelectionFacade.isPanelOpen$ = of(true);
      spyOn(autoRenameSnapshotSelectionFacade, 'cancelClicked');
      const fixture = TestBed.createComponent(DrawingAutoRenameSidePanelComponent);
      fixture.detectChanges();

      const cancelButton = fixture.debugElement.query(By.css('.theme-button-secondary'))
        .nativeElement as HTMLButtonElement;
      cancelButton.click();

      expect(autoRenameSnapshotSelectionFacade.cancelClicked).toHaveBeenCalled();
    });

    it('should continue auto rename process with selected snapshot when continue button is clicked', () => {
      const autoRenameSnapshotSelectionFacade = TestBed.inject(AutoRenameSnapshotSelectionFacade);
      autoRenameSnapshotSelectionFacade.isPanelOpen$ = of(true);
      spyOn(autoRenameSnapshotSelectionFacade, 'continueClicked');
      const fixture = TestBed.createComponent(DrawingAutoRenameSidePanelComponent);
      fixture.detectChanges();

      const continueButton = fixture.debugElement.query(By.css('.theme-button-primary'))
        .nativeElement as HTMLButtonElement;
      continueButton.click();

      expect(autoRenameSnapshotSelectionFacade.continueClicked).toHaveBeenCalled();
    });
  });
});

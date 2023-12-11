import { TestBed, waitForAsync } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { By } from '@angular/platform-browser';
import { EMPTY, of } from 'rxjs';
import { MockComponent, MockService } from 'ng-mocks';
import {
  SliderPanelComponent,
  SliderPanelTestDoubleComponent,
} from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { AutoRenameSnapshotSelectionPanelFacade } from '@hcworkspace/shared/estimating/auto-rename/data-access';
import { AutoRenameSelectionPreviewComponent } from '../auto-rename-selection-preview/auto-rename-selection-preview.component';
import { AutoRenameSnapshotSelectionPanelComponent } from './auto-rename-snapshot-selection-panel.component';

describe('AutoRenameSnapshotSelectionPanelComponent', () => {
  beforeEach(waitForAsync(() => {
    const autoRenameSnapshotSelectionPanelFacadeStub = MockService(AutoRenameSnapshotSelectionPanelFacade, {
      drawingNameSnapshotImageUrl$: EMPTY,
      isOpen$: EMPTY,
      isDrawingNameSnapshotAreaSelected$: EMPTY,
      isSheetNumberSnapshotAreaSelected$: EMPTY,
      sheetNumberSnapshotImageUrl$: EMPTY,
    });
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],
      declarations: [
        AutoRenameSnapshotSelectionPanelComponent,
        SliderPanelTestDoubleComponent,
        MockComponent(AutoRenameSelectionPreviewComponent),
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        {
          provide: AutoRenameSnapshotSelectionPanelFacade,
          useFactory: () => autoRenameSnapshotSelectionPanelFacadeStub,
        },
      ],
    })
      .overrideComponent(AutoRenameSnapshotSelectionPanelComponent, {
        set: {
          providers: [
            {
              provide: AutoRenameSnapshotSelectionPanelFacade,
              useFactory: () => autoRenameSnapshotSelectionPanelFacadeStub,
            },
          ],
        },
      })
      .compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(AutoRenameSnapshotSelectionPanelComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  describe('Snapshot Selection Side Panel Configuration', () => {
    let snapshotSelectionSidePanel: SliderPanelComponent;
    let autoRenameSnapshotSelectionPanelFacade: AutoRenameSnapshotSelectionPanelFacade;
    beforeEach(() => {
      autoRenameSnapshotSelectionPanelFacade = TestBed.inject(AutoRenameSnapshotSelectionPanelFacade);
      autoRenameSnapshotSelectionPanelFacade.isOpen$ = of(true);
      const fixture = TestBed.createComponent(AutoRenameSnapshotSelectionPanelComponent);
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
      expect(snapshotSelectionSidePanel.panelHeight).toEqual('calc(100% - 119px)');
    });

    it('should set top position', () => {
      expect(snapshotSelectionSidePanel.panelTopPosition).toEqual('119px');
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
      spyOn(autoRenameSnapshotSelectionPanelFacade, 'cancelClicked');

      snapshotSelectionSidePanel.close.emit();

      expect(autoRenameSnapshotSelectionPanelFacade.cancelClicked).toHaveBeenCalled();
    });
  });

  describe('Drawing name snapshot selection preview', () => {
    it('should set the image url to show drawing name selection preview', () => {
      const autoRenameSnapshotSelectionPanelFacade = TestBed.inject(AutoRenameSnapshotSelectionPanelFacade);
      autoRenameSnapshotSelectionPanelFacade.isOpen$ = of(true);
      autoRenameSnapshotSelectionPanelFacade.drawingNameSnapshotImageUrl$ = of('url');

      const fixture = TestBed.createComponent(AutoRenameSnapshotSelectionPanelComponent);
      fixture.detectChanges();

      const drawingNameSnapshotSelectionPreview = fixture.debugElement
        .queryAll(By.directive(AutoRenameSelectionPreviewComponent))
        .map((component) => component.injector.get(AutoRenameSelectionPreviewComponent))[0];
      expect(drawingNameSnapshotSelectionPreview.snapshotImageURL).toEqual('url');
    });

    it('should highlight the selection preview panel as selected', () => {
      const autoRenameSnapshotSelectionPanelFacade = TestBed.inject(AutoRenameSnapshotSelectionPanelFacade);
      autoRenameSnapshotSelectionPanelFacade.isOpen$ = of(true);
      autoRenameSnapshotSelectionPanelFacade.isDrawingNameSnapshotAreaSelected$ = of(true);

      const fixture = TestBed.createComponent(AutoRenameSnapshotSelectionPanelComponent);
      fixture.detectChanges();

      const drawingNameSnapshotSelectionPreview = fixture.debugElement
        .queryAll(By.directive(AutoRenameSelectionPreviewComponent))
        .map((component) => component.injector.get(AutoRenameSelectionPreviewComponent))[0];
      expect(drawingNameSnapshotSelectionPreview.isSnapshotAreaSelected).toBeTruthy();
    });

    it('should emit event when drawing name preview panel is selected', () => {
      const autoRenameSnapshotSelectionPanelFacade = TestBed.inject(AutoRenameSnapshotSelectionPanelFacade);
      autoRenameSnapshotSelectionPanelFacade.isOpen$ = of(true);
      spyOn(autoRenameSnapshotSelectionPanelFacade, 'drawingNameSnapshotAreaSelected');
      const fixture = TestBed.createComponent(AutoRenameSnapshotSelectionPanelComponent);
      fixture.detectChanges();

      const drawingNameSnapshotSelectionPreview = fixture.debugElement
        .queryAll(By.directive(AutoRenameSelectionPreviewComponent))
        .map((component) => component.injector.get(AutoRenameSelectionPreviewComponent))[0];
      drawingNameSnapshotSelectionPreview.snapshotAreaSelected.emit();

      expect(autoRenameSnapshotSelectionPanelFacade.drawingNameSnapshotAreaSelected).toHaveBeenCalled();
    });

    it('should emit event when drawing name preview panel edit selection is clicked', () => {
      const autoRenameSnapshotSelectionPanelFacade = TestBed.inject(AutoRenameSnapshotSelectionPanelFacade);
      autoRenameSnapshotSelectionPanelFacade.isOpen$ = of(true);
      spyOn(autoRenameSnapshotSelectionPanelFacade, 'drawingNameSnapshotEditSelectionClicked');
      const fixture = TestBed.createComponent(AutoRenameSnapshotSelectionPanelComponent);
      fixture.detectChanges();

      const drawingNameSnapshotSelectionPreview = fixture.debugElement
        .queryAll(By.directive(AutoRenameSelectionPreviewComponent))
        .map((component) => component.injector.get(AutoRenameSelectionPreviewComponent))[0];
      drawingNameSnapshotSelectionPreview.editSelectionClicked.emit();

      expect(autoRenameSnapshotSelectionPanelFacade.drawingNameSnapshotEditSelectionClicked).toHaveBeenCalled();
    });
  });

  describe('Sheet number snapshot selection preview', () => {
    it('should set the image url to show sheet number selection preview', () => {
      const autoRenameSnapshotSelectionPanelFacade = TestBed.inject(AutoRenameSnapshotSelectionPanelFacade);
      autoRenameSnapshotSelectionPanelFacade.isOpen$ = of(true);
      autoRenameSnapshotSelectionPanelFacade.sheetNumberSnapshotImageUrl$ = of('url');

      const fixture = TestBed.createComponent(AutoRenameSnapshotSelectionPanelComponent);
      fixture.detectChanges();

      const sheetNumberSnapshotSelectionPreview = fixture.debugElement
        .queryAll(By.directive(AutoRenameSelectionPreviewComponent))
        .map((component) => component.injector.get(AutoRenameSelectionPreviewComponent))[1];
      expect(sheetNumberSnapshotSelectionPreview.snapshotImageURL).toEqual('url');
    });

    it('should highlight the selection preview panel as selected', () => {
      const autoRenameSnapshotSelectionPanelFacade = TestBed.inject(AutoRenameSnapshotSelectionPanelFacade);
      autoRenameSnapshotSelectionPanelFacade.isOpen$ = of(true);
      autoRenameSnapshotSelectionPanelFacade.isSheetNumberSnapshotAreaSelected$ = of(true);

      const fixture = TestBed.createComponent(AutoRenameSnapshotSelectionPanelComponent);
      fixture.detectChanges();

      const sheetNumberSnapshotSelectionPreview = fixture.debugElement
        .queryAll(By.directive(AutoRenameSelectionPreviewComponent))
        .map((component) => component.injector.get(AutoRenameSelectionPreviewComponent))[1];
      expect(sheetNumberSnapshotSelectionPreview.isSnapshotAreaSelected).toBeTruthy();
    });

    it('should emit event when sheet number preview panel is selected', () => {
      const autoRenameSnapshotSelectionPanelFacade = TestBed.inject(AutoRenameSnapshotSelectionPanelFacade);
      autoRenameSnapshotSelectionPanelFacade.isOpen$ = of(true);
      spyOn(autoRenameSnapshotSelectionPanelFacade, 'sheetNumberSnapshotAreaSelected');
      const fixture = TestBed.createComponent(AutoRenameSnapshotSelectionPanelComponent);
      fixture.detectChanges();

      const sheetNumberSnapshotSelectionPreview = fixture.debugElement
        .queryAll(By.directive(AutoRenameSelectionPreviewComponent))
        .map((component) => component.injector.get(AutoRenameSelectionPreviewComponent))[1];
      sheetNumberSnapshotSelectionPreview.snapshotAreaSelected.emit();

      expect(autoRenameSnapshotSelectionPanelFacade.sheetNumberSnapshotAreaSelected).toHaveBeenCalled();
    });

    it('should emit event when sheet number preview panel edit selection is clicked', () => {
      const autoRenameSnapshotSelectionPanelFacade = TestBed.inject(AutoRenameSnapshotSelectionPanelFacade);
      autoRenameSnapshotSelectionPanelFacade.isOpen$ = of(true);
      spyOn(autoRenameSnapshotSelectionPanelFacade, 'sheetNumberSnapshotEditSelectionClicked');
      const fixture = TestBed.createComponent(AutoRenameSnapshotSelectionPanelComponent);
      fixture.detectChanges();

      const sheetNumberSnapshotSelectionPreview = fixture.debugElement
        .queryAll(By.directive(AutoRenameSelectionPreviewComponent))
        .map((component) => component.injector.get(AutoRenameSelectionPreviewComponent))[1];
      sheetNumberSnapshotSelectionPreview.editSelectionClicked.emit();

      expect(autoRenameSnapshotSelectionPanelFacade.sheetNumberSnapshotEditSelectionClicked).toHaveBeenCalled();
    });
  });

  describe('Snapshot Selection Side Panel Footer', () => {
    it('should cancel auto rename process when cancel button is clicked', () => {
      const autoRenameSnapshotSelectionPanelFacade = TestBed.inject(AutoRenameSnapshotSelectionPanelFacade);
      autoRenameSnapshotSelectionPanelFacade.isOpen$ = of(true);
      spyOn(autoRenameSnapshotSelectionPanelFacade, 'cancelClicked');
      const fixture = TestBed.createComponent(AutoRenameSnapshotSelectionPanelComponent);
      fixture.detectChanges();

      const cancelButton = fixture.debugElement.query(By.css('.theme-button-secondary'))
        .nativeElement as HTMLButtonElement;
      cancelButton.click();

      expect(autoRenameSnapshotSelectionPanelFacade.cancelClicked).toHaveBeenCalled();
    });

    it('should continue auto rename process with selected snapshot when continue button is clicked', () => {
      const autoRenameSnapshotSelectionPanelFacade = TestBed.inject(AutoRenameSnapshotSelectionPanelFacade);
      autoRenameSnapshotSelectionPanelFacade.isOpen$ = of(true);
      spyOn(autoRenameSnapshotSelectionPanelFacade, 'continueClicked');
      const fixture = TestBed.createComponent(AutoRenameSnapshotSelectionPanelComponent);
      fixture.detectChanges();

      const continueButton = fixture.debugElement.query(By.css('.theme-button-primary'))
        .nativeElement as HTMLButtonElement;
      continueButton.click();

      expect(autoRenameSnapshotSelectionPanelFacade.continueClicked).toHaveBeenCalled();
    });

    it('should be enabled the continue auto rename continue button when sheet number snapshot and drawing name are selected', () => {
      const autoRenameSnapshotSelectionPanelFacade = TestBed.inject(AutoRenameSnapshotSelectionPanelFacade);
      autoRenameSnapshotSelectionPanelFacade.isOpen$ = of(true);
      autoRenameSnapshotSelectionPanelFacade.sheetNumberSnapshotImageUrl$ = of('sheet-url');
      autoRenameSnapshotSelectionPanelFacade.drawingNameSnapshotImageUrl$ = of('name-url');

      const fixture = TestBed.createComponent(AutoRenameSnapshotSelectionPanelComponent);
      fixture.detectChanges();

      const continueButton = fixture.debugElement.query(By.css('.theme-button-primary'))
        .nativeElement as HTMLButtonElement;

      expect(continueButton.disabled).toBeFalsy();
    });

    [
      { sheetNumberSnapshotImageUrl: undefined, drawingNameSnapshotImageUrl: 'name-url' },
      { sheetNumberSnapshotImageUrl: 'sheet-url', drawingNameSnapshotImageUrl: undefined },
      { sheetNumberSnapshotImageUrl: undefined, drawingNameSnapshotImageUrl: undefined },
    ].forEach((testCases) => {
      it(`should be disabled the continue auto rename continue button when sheet number snapshot is ${
        testCases.sheetNumberSnapshotImageUrl ? 'selected' : 'not selected'
      } or drawing name is ${testCases.drawingNameSnapshotImageUrl ? 'selected' : 'not selected'}
      }`, () => {
        const autoRenameSnapshotSelectionPanelFacade = TestBed.inject(AutoRenameSnapshotSelectionPanelFacade);
        autoRenameSnapshotSelectionPanelFacade.isOpen$ = of(true);
        autoRenameSnapshotSelectionPanelFacade.sheetNumberSnapshotImageUrl$ = of(testCases.sheetNumberSnapshotImageUrl);
        autoRenameSnapshotSelectionPanelFacade.drawingNameSnapshotImageUrl$ = of(testCases.drawingNameSnapshotImageUrl);

        const fixture = TestBed.createComponent(AutoRenameSnapshotSelectionPanelComponent);
        fixture.detectChanges();

        const continueButton = fixture.debugElement.query(By.css('.theme-button-primary'))
          .nativeElement as HTMLButtonElement;

        expect(continueButton.disabled).toBeTruthy();
      });
    });
  });
});

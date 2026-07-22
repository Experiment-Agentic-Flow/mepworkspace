import { TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { By } from '@angular/platform-browser';
import { AutoRenameSnapshotSelectionPanelFacade } from '@hcworkspace/shared/estimating/auto-rename/data-access';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { AutoRenameSelectionPreviewComponent } from '../auto-rename-selection-preview/auto-rename-selection-preview.component';
import { AutoRenameSnapshotSelectionPanelComponent } from './auto-rename-snapshot-selection-panel.component';

describe('AutoRenameSnapshotSelectionPanelComponent', () => {
  beforeEach(async () => {
    jest.clearAllMocks();

    const autoRenameSnapshotSelectionPanelFacadeStub = MockService(AutoRenameSnapshotSelectionPanelFacade, {
      drawingNameSnapshotImageUrl$: EMPTY,
      isDrawingNameSnapshotAreaSelected$: EMPTY,
      isSheetNumberSnapshotAreaSelected$: EMPTY,
      sheetNumberSnapshotImageUrl$: EMPTY,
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
      declarations: [AutoRenameSnapshotSelectionPanelComponent, MockComponent(AutoRenameSelectionPreviewComponent)],
      providers: [
        {
          provide: AutoRenameSnapshotSelectionPanelFacade,
          useFactory: () => autoRenameSnapshotSelectionPanelFacadeStub,
        },
        provideZoneChangeDetection(),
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
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(AutoRenameSnapshotSelectionPanelComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  describe('Drawing name snapshot selection preview', () => {
    it('should set the image url to show drawing name selection preview', () => {
      const autoRenameSnapshotSelectionPanelFacade = TestBed.inject(AutoRenameSnapshotSelectionPanelFacade);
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
      jest.spyOn(autoRenameSnapshotSelectionPanelFacade, 'drawingNameSnapshotAreaSelected');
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
      jest.spyOn(autoRenameSnapshotSelectionPanelFacade, 'drawingNameSnapshotEditSelectionClicked');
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
      jest.spyOn(autoRenameSnapshotSelectionPanelFacade, 'sheetNumberSnapshotAreaSelected');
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
      jest.spyOn(autoRenameSnapshotSelectionPanelFacade, 'sheetNumberSnapshotEditSelectionClicked');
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
      jest.spyOn(autoRenameSnapshotSelectionPanelFacade, 'cancelClicked');
      const fixture = TestBed.createComponent(AutoRenameSnapshotSelectionPanelComponent);
      fixture.detectChanges();

      const cancelButton = fixture.debugElement.query(By.css('.theme-button-secondary'))
        .nativeElement as HTMLButtonElement;
      cancelButton.click();

      expect(autoRenameSnapshotSelectionPanelFacade.cancelClicked).toHaveBeenCalled();
    });

    it('should continue auto rename process with selected snapshot when continue button is clicked', () => {
      const autoRenameSnapshotSelectionPanelFacade = TestBed.inject(AutoRenameSnapshotSelectionPanelFacade);
      jest.spyOn(autoRenameSnapshotSelectionPanelFacade, 'continueClicked');
      const fixture = TestBed.createComponent(AutoRenameSnapshotSelectionPanelComponent);
      fixture.detectChanges();

      const continueButton = fixture.debugElement.query(By.css('.theme-button-primary'))
        .nativeElement as HTMLButtonElement;
      continueButton.click();

      expect(autoRenameSnapshotSelectionPanelFacade.continueClicked).toHaveBeenCalled();
    });

    it('should be enabled the continue auto rename continue button when sheet number snapshot and drawing name are selected', () => {
      const autoRenameSnapshotSelectionPanelFacade = TestBed.inject(AutoRenameSnapshotSelectionPanelFacade);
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

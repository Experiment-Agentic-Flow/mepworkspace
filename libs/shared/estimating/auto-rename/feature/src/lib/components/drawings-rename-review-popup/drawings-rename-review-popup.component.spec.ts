import { TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { By } from '@angular/platform-browser';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { DxPopupComponent } from 'devextreme-angular';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';

import { DrawingsRenameReviewPopupFacade } from '@hcworkspace/shared/estimating/auto-rename/data-access';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';

import { featureScopeName } from '../../transloco.scope';
import { DrawingsRenameReviewGridComponent } from './drawings-rename-review-grid/drawings-rename-review-grid.component';
import { DrawingsRenameReviewPopupComponent } from './drawings-rename-review-popup.component';

describe('DrawingsRenameReviewPopupComponent', () => {
  const SELECTED_RENAME_DRAWINGS_MOCK = [
    {
      extractedDrawingName: 'extracted-drawing-name-1',
      id: 'id-1',
      originalDrawingName: 'original-drawing-name-1',
    },
    {
      extractedDrawingName: 'extracted-drawing-name-2',
      id: 'id-2',
      originalDrawingName: 'original-drawing-name-2',
    },
  ];

  const RENAME_DRAWINGS_MOCK = [
    {
      extractedDrawingName: '',
      id: 'id-1',
      originalDrawingName: 'original-drawing-name-1',
    },
    {
      extractedDrawingName: '',
      id: 'id-2',
      originalDrawingName: 'original-drawing-name-2',
    },
  ];

  beforeEach(async () => {
    jest.clearAllMocks();

    const drawingsRenameReviewPopupFacadeStub = MockService(DrawingsRenameReviewPopupFacade, {
      isOpen$: EMPTY,
      isRenameDrawingsInProgress$: EMPTY,
      renameDrawingsSuccess$: EMPTY,
      renameDrawingsFailure$: EMPTY,
      selectedRenameDrawings$: EMPTY,
      renameDrawings$: EMPTY,
    });
    const toastServiceStub = MockService(MepToastService);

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
        DrawingsRenameReviewPopupComponent,
        MockComponent(DrawingsRenameReviewGridComponent),
        MockComponent(DxPopupComponent),
        MockDirective(SpinnerDirective),
      ],
      providers: [
        {
          provide: DrawingsRenameReviewPopupFacade,
          useFactory: () => drawingsRenameReviewPopupFacadeStub,
        },
        {
          provide: MepToastService,
          useFactory: () => toastServiceStub,
        },
        provideZoneChangeDetection(),
      ],
    })
      .overrideComponent(DrawingsRenameReviewPopupComponent, {
        set: {
          providers: [
            {
              provide: DrawingsRenameReviewPopupFacade,
              useFactory: () => drawingsRenameReviewPopupFacadeStub,
            },
          ],
        },
      })
      .compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(DrawingsRenameReviewPopupComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  it('should not show popup when drawings rename review popup open is false', () => {
    const drawingsRenameReviewPopupFacade = TestBed.inject(DrawingsRenameReviewPopupFacade);
    drawingsRenameReviewPopupFacade.isOpen$ = of(false);
    const fixture = TestBed.createComponent(DrawingsRenameReviewPopupComponent);
    fixture.detectChanges();

    const popupComponent = fixture.debugElement.query(By.directive(DxPopupComponent));

    expect(popupComponent).toBeNull();
  });

  describe('configuration', () => {
    let popupComponent: DxPopupComponent;
    beforeEach(() => {
      const drawingsRenameReviewPopupFacade = TestBed.inject(DrawingsRenameReviewPopupFacade);
      drawingsRenameReviewPopupFacade.isOpen$ = of(true);
      const fixture = TestBed.createComponent(DrawingsRenameReviewPopupComponent);
      fixture.detectChanges();

      popupComponent = fixture.debugElement.query(By.directive(DxPopupComponent)).injector.get(DxPopupComponent);
    });

    it('should set the height as auto', () => {
      expect(popupComponent.height).toEqual('auto');
    });

    it('should set the width', () => {
      expect(popupComponent.width).toEqual('1100px');
    });

    it('should show popup title', () => {
      expect(popupComponent.showTitle).toBeTruthy();
    });

    it('should not enable the dragging', () => {
      expect(popupComponent.dragEnabled).toBeFalsy();
    });

    it('should enable the shading', () => {
      expect(popupComponent.shading).toBeTruthy();
    });

    it('should not enable the hiding when click out of popup', () => {
      expect(popupComponent.hideOnOutsideClick).toBeFalsy();
    });

    it('should not show the close button', () => {
      expect(popupComponent.showCloseButton).toBeFalsy();
    });

    it('should set popup visible is true', () => {
      expect(popupComponent.visible).toBeTruthy();
    });
  });

  describe('cancel button', () => {
    it('should dispath an action when cancel button is clicked', () => {
      const drawingsRenameReviewPopupFacade = TestBed.inject(DrawingsRenameReviewPopupFacade);
      drawingsRenameReviewPopupFacade.isOpen$ = of(true);
      jest.spyOn(drawingsRenameReviewPopupFacade, 'cancelled');
      const fixture = TestBed.createComponent(DrawingsRenameReviewPopupComponent);
      fixture.detectChanges();

      const cancelButton = fixture.debugElement.query(By.css('.drawings-rename-review-footer .theme-button-secondary'))
        .nativeElement as HTMLButtonElement;
      cancelButton.click();

      expect(drawingsRenameReviewPopupFacade.cancelled).toHaveBeenCalled();
    });
  });

  describe('continue button', () => {
    it('should disable continue button when rename drawings are not selected', () => {
      const drawingsRenameReviewPopupFacade = TestBed.inject(DrawingsRenameReviewPopupFacade);
      drawingsRenameReviewPopupFacade.isOpen$ = of(true);
      drawingsRenameReviewPopupFacade.isRenameDrawingsInProgress$ = of(false);
      drawingsRenameReviewPopupFacade.selectedRenameDrawings$ = of([]);
      const fixture = TestBed.createComponent(DrawingsRenameReviewPopupComponent);
      fixture.detectChanges();

      const continueButton = fixture.debugElement.query(By.css('.drawings-rename-review-footer .theme-button-primary'))
        .nativeElement as HTMLButtonElement;
      expect(continueButton.disabled).toBeTruthy();
    });

    it('should disable continue button when rename drawings in progress', () => {
      const drawingsRenameReviewPopupFacade = TestBed.inject(DrawingsRenameReviewPopupFacade);
      drawingsRenameReviewPopupFacade.isOpen$ = of(true);
      drawingsRenameReviewPopupFacade.isRenameDrawingsInProgress$ = of(true);
      drawingsRenameReviewPopupFacade.selectedRenameDrawings$ = of(SELECTED_RENAME_DRAWINGS_MOCK);
      const fixture = TestBed.createComponent(DrawingsRenameReviewPopupComponent);
      fixture.detectChanges();

      const continueButton = fixture.debugElement.query(By.css('.drawings-rename-review-footer .theme-button-primary'))
        .nativeElement as HTMLButtonElement;
      expect(continueButton.disabled).toBeTruthy();
    });

    it('should not disable continue button when rename drawings are selected', () => {
      const drawingsRenameReviewPopupFacade = TestBed.inject(DrawingsRenameReviewPopupFacade);
      drawingsRenameReviewPopupFacade.isOpen$ = of(true);
      drawingsRenameReviewPopupFacade.isRenameDrawingsInProgress$ = of(false);
      drawingsRenameReviewPopupFacade.selectedRenameDrawings$ = of(SELECTED_RENAME_DRAWINGS_MOCK);
      const fixture = TestBed.createComponent(DrawingsRenameReviewPopupComponent);
      fixture.detectChanges();

      const continueButton = fixture.debugElement.query(By.css('.drawings-rename-review-footer .theme-button-primary'))
        .nativeElement as HTMLButtonElement;
      expect(continueButton.disabled).toBeFalsy();
    });

    it('should emit an action when continue button is clicked', () => {
      const drawingsRenameReviewPopupFacade = TestBed.inject(DrawingsRenameReviewPopupFacade);
      drawingsRenameReviewPopupFacade.isOpen$ = of(true);
      drawingsRenameReviewPopupFacade.isRenameDrawingsInProgress$ = of(false);
      drawingsRenameReviewPopupFacade.selectedRenameDrawings$ = of(SELECTED_RENAME_DRAWINGS_MOCK);
      jest.spyOn(drawingsRenameReviewPopupFacade, 'continueClicked');
      const fixture = TestBed.createComponent(DrawingsRenameReviewPopupComponent);
      fixture.detectChanges();

      const continueButton = fixture.debugElement.query(By.css('.drawings-rename-review-footer .theme-button-primary'))
        .nativeElement as HTMLButtonElement;
      continueButton.click();

      expect(drawingsRenameReviewPopupFacade.continueClicked).toHaveBeenCalled();
    });

    it('should show success toast when rename drawings are succeed', () => {
      const drawingsRenameReviewPopupFacade = TestBed.inject(DrawingsRenameReviewPopupFacade);
      drawingsRenameReviewPopupFacade.isOpen$ = of(true);
      drawingsRenameReviewPopupFacade.isRenameDrawingsInProgress$ = of(false);
      drawingsRenameReviewPopupFacade.renameDrawingsSuccess$ = of({} as any);
      drawingsRenameReviewPopupFacade.selectedRenameDrawings$ = of(SELECTED_RENAME_DRAWINGS_MOCK);
      const toastService = TestBed.inject(MepToastService);
      jest.spyOn(toastService, 'success');
      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate').mockImplementation((key) => {
        if (key === `${featureScopeName}.drawingsRenameReview.renameDrawingsSuccess`) {
          return 'success';
        }

        return '' as any;
      });
      const fixture = TestBed.createComponent(DrawingsRenameReviewPopupComponent);
      fixture.detectChanges();

      const continueButton = fixture.debugElement.query(By.css('.drawings-rename-review-footer .theme-button-primary'))
        .nativeElement as HTMLButtonElement;
      continueButton.click();

      expect(toastService.success).toHaveBeenCalledWith('success');
    });

    it('should show error toast when rename drawings are failed', () => {
      const drawingsRenameReviewPopupFacade = TestBed.inject(DrawingsRenameReviewPopupFacade);
      drawingsRenameReviewPopupFacade.isOpen$ = of(true);
      drawingsRenameReviewPopupFacade.isRenameDrawingsInProgress$ = of(false);
      drawingsRenameReviewPopupFacade.renameDrawingsFailure$ = of({} as any);
      drawingsRenameReviewPopupFacade.selectedRenameDrawings$ = of(SELECTED_RENAME_DRAWINGS_MOCK);
      const toastService = TestBed.inject(MepToastService);
      jest.spyOn(toastService, 'error');
      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate').mockImplementation((key) => {
        if (key === `${featureScopeName}.drawingsRenameReview.renameDrawingsFailure`) {
          return 'failure';
        }

        return '' as any;
      });
      const fixture = TestBed.createComponent(DrawingsRenameReviewPopupComponent);
      fixture.detectChanges();

      const continueButton = fixture.debugElement.query(By.css('.drawings-rename-review-footer .theme-button-primary'))
        .nativeElement as HTMLButtonElement;
      continueButton.click();

      expect(toastService.error).toHaveBeenCalledWith('failure');
    });
  });

  describe('show messages', () => {
    [
      {
        selectedRenameDrawings: [],
        renameDrawings: [],
        successMessage: 'noDrawingsSelected',
        failedMessage: 'noErrors',
      },
      {
        selectedRenameDrawings: [SELECTED_RENAME_DRAWINGS_MOCK[0]],
        renameDrawings: [RENAME_DRAWINGS_MOCK[0]],
        successMessage: 'drawingSelected',
        failedMessage: 'error',
      },
      {
        selectedRenameDrawings: SELECTED_RENAME_DRAWINGS_MOCK,
        renameDrawings: RENAME_DRAWINGS_MOCK,
        successMessage: 'drawingsSelected',
        failedMessage: 'errors',
      },
    ].forEach((testData) =>
      it('should indicate the count of selected drawings and display the number of errors based on the quantity of drawings that cannot be renamed', () => {
        const drawingsRenameReviewPopupFacade = TestBed.inject(DrawingsRenameReviewPopupFacade);
        drawingsRenameReviewPopupFacade.isOpen$ = of(true);
        drawingsRenameReviewPopupFacade.selectedRenameDrawings$ = of(testData.selectedRenameDrawings as any);
        drawingsRenameReviewPopupFacade.renameDrawings$ = of(testData.renameDrawings as any);
        drawingsRenameReviewPopupFacade.isImageTextExtractionInProgress$ = of(false);

        const translocoService = TestBed.inject(TranslocoService);
        jest.spyOn(translocoService, 'translate').mockImplementation((key) => {
          if (key === `${featureScopeName}.drawingsRenameReview.${testData.successMessage}`) {
            return testData.successMessage;
          }
          if (key === `${featureScopeName}.drawingsRenameReview.${testData.failedMessage}`) {
            return testData.failedMessage;
          }

          return '' as any;
        });
        const fixture = TestBed.createComponent(DrawingsRenameReviewPopupComponent);
        fixture.detectChanges();

        const successText = fixture.debugElement.query(By.css('.success')).nativeElement as HTMLDivElement;
        expect(successText.textContent).toBe(testData.successMessage);

        const failedText = fixture.debugElement.query(By.css('.failed')).nativeElement as HTMLDivElement;
        expect(failedText.textContent).toBe(testData.failedMessage);
      })
    );
  });
});

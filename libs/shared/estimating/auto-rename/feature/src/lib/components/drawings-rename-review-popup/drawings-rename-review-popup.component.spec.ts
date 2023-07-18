import { TestBed, waitForAsync } from '@angular/core/testing';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { MockModule, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { DxPopupComponent, DxPopupModule } from 'devextreme-angular';
import { By } from '@angular/platform-browser';

import { DrawingsRenameReviewPopupFacade } from '@hcworkspace/shared/estimating/auto-rename/data-access';

import { DrawingsRenameReviewPopupComponent } from './drawings-rename-review-popup.component';

describe('DrawingsRenameReviewPopupComponent', () => {
  beforeEach(waitForAsync(() => {
    const drawingsRenameReviewPopupFacadeStub = MockService(DrawingsRenameReviewPopupFacade, {
      isOpen$: EMPTY,
    });

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, MockModule(DxPopupModule)],
      declarations: [DrawingsRenameReviewPopupComponent],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        {
          provide: DrawingsRenameReviewPopupFacade,
          useFactory: () => drawingsRenameReviewPopupFacadeStub,
        },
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
  }));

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

      popupComponent = fixture.debugElement
        .query(By.directive(DxPopupComponent))
        .injector.get(DxPopupComponent);
    });

    it('should set the height as auto', () => {
      expect(popupComponent.height).toEqual('auto');
    });

    it('should set the width', () => {
      expect(popupComponent.width).toEqual('800px');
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
      spyOn(drawingsRenameReviewPopupFacade, 'cancelled');
      const fixture = TestBed.createComponent(DrawingsRenameReviewPopupComponent);
      fixture.detectChanges();

      const cancelButton = fixture.debugElement.query(By.css('.drawings-rename-review-footer .theme-button-secondary')).nativeElement as HTMLButtonElement;
      cancelButton.click();

      expect(drawingsRenameReviewPopupFacade.cancelled).toHaveBeenCalled();
    })
  })
});

import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { Observable, Subject } from 'rxjs';
import { take, takeUntil } from 'rxjs/operators';
import { TranslocoService } from '@jsverse/transloco';

import { DrawingsRenameReviewPopupFacade } from '@hcworkspace/shared/estimating/auto-rename/data-access';
import { DrawingRename } from '@hcworkspace/shared/estimating/auto-rename/model';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';

import { featureScopeName } from '../../transloco.scope';

@Component({
  selector: 'mep-drawings-rename-review-popup',
  templateUrl: './drawings-rename-review-popup.component.html',
  styleUrls: ['./drawings-rename-review-popup.component.scss'],
  providers: [DrawingsRenameReviewPopupFacade],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DrawingsRenameReviewPopupComponent implements OnInit, OnDestroy {
  isOpen$: Observable<boolean>;
  isRenameDrawingsInProgress$: Observable<boolean>;
  selectedRenameDrawings$: Observable<Array<DrawingRename>>;
  renameDrawings: Array<DrawingRename>;
  isImageTextExtractionInProgress$: Observable<boolean>;
  progressIndicator$: Observable<number>;

  private unsubscribe$ = new Subject<void>();

  constructor(
    private drawingsRenameReviewPopupFacade: DrawingsRenameReviewPopupFacade,
    private toastService: MepToastService,
    private translocoService: TranslocoService
  ) {}

  ngOnInit(): void {
    this.isOpen$ = this.drawingsRenameReviewPopupFacade.isOpen$;
    this.isRenameDrawingsInProgress$ = this.drawingsRenameReviewPopupFacade.isRenameDrawingsInProgress$;
    this.selectedRenameDrawings$ = this.drawingsRenameReviewPopupFacade.selectedRenameDrawings$;
    this.isImageTextExtractionInProgress$ = this.drawingsRenameReviewPopupFacade.isImageTextExtractionInProgress$;
    this.progressIndicator$ = this.drawingsRenameReviewPopupFacade.progressIndicator$;

    this.drawingsRenameReviewPopupFacade.renameDrawings$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((renameDrawings) => {
        this.renameDrawings = renameDrawings;
      });
  }

  onCancelButtonClicked() {
    this.drawingsRenameReviewPopupFacade.cancelled();
  }

  onContinueClicked() {
    this.drawingsRenameReviewPopupFacade.continueClicked();

    this.drawingsRenameReviewPopupFacade.renameDrawingsSuccess$
      .pipe(take(1), takeUntil(this.unsubscribe$))
      .subscribe(() => {
        this.toastService.success(
          this.translocoService.translate(`${featureScopeName}.drawingsRenameReview.renameDrawingsSuccess`)
        );
      });

    this.drawingsRenameReviewPopupFacade.renameDrawingsFailure$
      .pipe(take(1), takeUntil(this.unsubscribe$))
      .subscribe(() => {
        this.toastService.error(
          this.translocoService.translate(`${featureScopeName}.drawingsRenameReview.renameDrawingsFailure`)
        );
      });
  }

  getProgressIndicatorMessage(count: number): string {
    if (this.isImageTextExtractionInProgress$) {
      return this.translate(`progressIndicator`, count);
    }
  }

  getSelectedDrawingsMessage(count: number): string {
    if (count === 0) {
      return this.translate(`noDrawingsSelected`);
    }
    return count === 1 ? this.translate(`drawingSelected`) : this.translate(`drawingsSelected`, count);
  }

  getFailedMessage(): string {
    const count = this.renameDrawings?.filter((item) => item.extractedDrawingName === '').length;
    if (count === 0) {
      return this.translate(`noErrors`);
    }
    return count === 1 ? this.translate(`error`) : this.translate(`errors`, count);
  }

  private translate(message: string, param?: number): string {
    return this.translocoService.translate(`${featureScopeName}.drawingsRenameReview.${message}`, { count: param });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}

import { Component, OnDestroy, OnInit } from '@angular/core';
import { Observable, Subject } from 'rxjs';
import { take, takeUntil } from 'rxjs/operators';
import { TranslocoService } from '@ngneat/transloco';

import { DrawingsRenameReviewPopupFacade } from '@hcworkspace/shared/estimating/auto-rename/data-access';
import { DrawingRename } from '@hcworkspace/shared/estimating/auto-rename/model';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';

import { featureScopeName } from '../../transloco.scope';

@Component({
  selector: 'mep-drawings-rename-review-popup',
  templateUrl: './drawings-rename-review-popup.component.html',
  styleUrls: ['./drawings-rename-review-popup.component.scss'],
  providers: [DrawingsRenameReviewPopupFacade],
})
export class DrawingsRenameReviewPopupComponent implements OnInit, OnDestroy {
  isOpen$: Observable<boolean>;
  isRenameDrawingsInProgress$: Observable<boolean>;
  selectedRenameDrawings$: Observable<Array<DrawingRename>>;

  private unsubscribe$ = new Subject();

  constructor(
    private drawingsRenameReviewPopupFacade: DrawingsRenameReviewPopupFacade,
    private toastService: MepToastService,
    private translocoService: TranslocoService
  ) {}

  ngOnInit(): void {
    this.isOpen$ = this.drawingsRenameReviewPopupFacade.isOpen$;
    this.isRenameDrawingsInProgress$ = this.drawingsRenameReviewPopupFacade.isRenameDrawingsInProgress$;
    this.selectedRenameDrawings$ = this.drawingsRenameReviewPopupFacade.selectedRenameDrawings$;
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

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}

import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs';

import { DrawingsRenameReviewPopupFacade } from '@hcworkspace/shared/estimating/auto-rename/data-access';

@Component({
  selector: 'mep-drawings-rename-review-popup',
  templateUrl: './drawings-rename-review-popup.component.html',
  styleUrls: ['./drawings-rename-review-popup.component.scss'],
  providers: [DrawingsRenameReviewPopupFacade],
})
export class DrawingsRenameReviewPopupComponent implements OnInit {
  isOpen$: Observable<boolean>;

  constructor(private drawingsRenameReviewPopupFacade: DrawingsRenameReviewPopupFacade) {}

  ngOnInit(): void {
    this.isOpen$ = this.drawingsRenameReviewPopupFacade.isOpen$;
  }

  onCancelButtonClicked() {
    this.drawingsRenameReviewPopupFacade.cancelled();
  }
}

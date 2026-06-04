import { Component, computed, EventEmitter, Input, OnDestroy, Output } from '@angular/core';

import { toSignal } from '@angular/core/rxjs-interop';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import { Match, SecondarySearchArea } from '@hcworkspace/shared/estimating/autocount/model';
import { Subject } from 'rxjs';

@Component({
  selector: 'mep-autocount-review-in-grid',
  templateUrl: './autocount-review-in-grid.component.html',
  styleUrls: ['./autocount-review-in-grid.component.scss'],
  standalone: false,
})
export class AutoCountReviewInGridComponent implements OnDestroy {
  @Input() primarySearchId: string;
  @Input() subSearchId: string;
  @Input() drawingRotation: number;
  readonly selectedSearch = this.autocountFacade.selectedSearch;
  readonly isAutomatedSearch = computed(() => Boolean(this.selectedSearch()?.isAutomated));
  readonly allUncountedMatchesSelected$ = this.autocountFacade.areAllUncountedMatchesSelected$;
  readonly isAnyMatchSelected$ = this.autocountFacade.isAnyUncountedMatchSelected$;
  readonly remainingSelectionCount$ = this.autocountFacade.remainingSelectionCount$;

  @Output() close = new EventEmitter();
  @Output() defineSecondarySearchArea: EventEmitter<SecondarySearchArea> = new EventEmitter<SecondarySearchArea>();

  readonly selectedSearchId = this.autocountFacade.selectedSearchId;
  readonly uncountedMatches = toSignal(this.autocountFacade.uncountedMatches$);

  readonly autocountAI = this.featureFlagsApi.getFlagStatus('TruEst_LC_2DCanvas_AutoCountAI');

  private readonly unsubscribe$ = new Subject<void>();

  constructor(private autocountFacade: AutocountFacade) {}

  onReviewOnDrawing() {
    this.autocountFacade.reviewOnDrawing();
  }

  onClose() {
    this.close.emit();
  }

  onDefineSecondarySearchArea(match: Match) {
    this.close.emit();

    this.defineSecondarySearchArea.emit({
      centerX: match.centerX,
      centerY: match.centerY,
      height: match.height,
      searchId: this.selectedSearchId(),
      width: match.width,
      orientation: match.orientation,
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}

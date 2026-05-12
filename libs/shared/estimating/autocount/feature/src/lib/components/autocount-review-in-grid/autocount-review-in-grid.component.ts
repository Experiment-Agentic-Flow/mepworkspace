import { Component, computed, EventEmitter, Input, OnDestroy, Output, ViewChild } from '@angular/core';

import { toSignal } from '@angular/core/rxjs-interop';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import { Match, SecondarySearchArea } from '@hcworkspace/shared/estimating/autocount/model';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { Subject } from 'rxjs';
import { AutocountReviewPanelComponent } from '../autocount-review-panel/autocount-review-panel.component';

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

  @Output() close = new EventEmitter();
  @Output() defineSecondarySearchArea: EventEmitter<SecondarySearchArea> = new EventEmitter<SecondarySearchArea>();
  @ViewChild(AutocountReviewPanelComponent) reviewPanelComponent: AutocountReviewPanelComponent;

  readonly selectedSearchId = this.autocountFacade.selectedSearchId;
  readonly selectedSearch = this.autocountFacade.selectedSearch;
  readonly isAutomatedSearch = computed(() => Boolean(this.selectedSearch()?.isAutomated));
  readonly allUncountedMatchesSelected$ = this.autocountFacade.areAllUncountedMatchesSelected$;
  readonly isAnyMatchSelected$ = this.autocountFacade.isAnyUncountedMatchSelected$;
  readonly remainingSelectionCount$ = this.autocountFacade.remainingSelectionCount$;
  readonly uncountedMatches = toSignal(this.autocountFacade.uncountedMatches$);
  readonly selectedMatchesCount = computed(() => this.uncountedMatches()?.filter((m) => m.selected).length ?? 0);
  readonly totalMatchesCount = computed(() => this.uncountedMatches()?.length ?? 0);

  private readonly unsubscribe$ = new Subject<void>();

  constructor(
    private autocountFacade: AutocountFacade,
    private mepDialogService: MepDialogService
  ) {}

  selectAll(state: boolean) {
    this.reviewPanelComponent.selectAll(state);
  }

  onReviewOnDrawing() {
    this.autocountFacade.reviewOnDrawing();
  }

  onClose() {
    this.close.emit();
  }

  deleteSelectedMatches() {
    const deleteDialog = this.mepDialogService.deleteConfirmation();
    deleteDialog.afterClosed$.subscribe((deleteConfirmed) => {
      if (deleteConfirmed) {
        this.autocountFacade.deleteSelectedMatches();
      }
    });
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

  onEditSearch(): void {
    this.autocountFacade.editSearch();
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}

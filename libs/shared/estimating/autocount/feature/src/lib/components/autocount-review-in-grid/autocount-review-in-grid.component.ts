import { Component, computed, EventEmitter, OnDestroy, Output, ViewChild } from '@angular/core';

import { toSignal } from '@angular/core/rxjs-interop';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import { Match, SecondarySearchArea } from '@hcworkspace/shared/estimating/autocount/model';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { TranslocoService } from '@ngneat/transloco';
import { format } from 'date-fns';
import { Subject } from 'rxjs';
import { AutocountDrawComponent } from '../autocount-draw/autocount-draw.component';

@Component({
  selector: 'mep-autocount-review-in-grid',
  templateUrl: './autocount-review-in-grid.component.html',
  styleUrls: ['./autocount-review-in-grid.component.scss'],
  standalone: false,
})
export class AutoCountReviewInGridComponent implements OnDestroy {
  @Output() close = new EventEmitter();
  @Output() defineSecondarySearchArea: EventEmitter<SecondarySearchArea> = new EventEmitter<SecondarySearchArea>();
  @ViewChild(AutocountDrawComponent) autoDrawComponent: AutocountDrawComponent;

  primarySearchId: string;
  subSearchId: string;
  drawingRotation: number;

  readonly selectedSearchId = this.autocountFacade.selectedSearchId;
  readonly selectedSearch = this.autocountFacade.selectedSearch;
  readonly selectedSearchStartDate = computed(() => {
    const date = this.selectedSearch()?.startDate ? new Date(this.selectedSearch().startDate + 'Z') : null;

    if (!date || isNaN(date.getTime())) {
      return '';
    }

    const dateTimeFormat = this.translocoService.translate('dateTimeFormat');
    return format(date, dateTimeFormat);
  });
  readonly isAutomatedSearch = computed(() => Boolean(this.selectedSearch()?.isAutomated));
  readonly allUncountedMatchesSelected$ = this.autocountFacade.areAllUncountedMatchesSelected$;
  readonly isAnyMatchSelected$ = this.autocountFacade.isAnyUncountedMatchSelected$;
  readonly remainingSelectionCount$ = this.autocountFacade.remainingSelectionCount$;
  readonly uncountedMatches = toSignal(this.autocountFacade.uncountedMatches$);

  private readonly unsubscribe$ = new Subject<void>();

  constructor(
    private autocountFacade: AutocountFacade,
    private mepDialogService: MepDialogService,
    private translocoService: TranslocoService
  ) {}

  init(searchId: string, subSearchId?: string, rotation: number = 0) {
    this.autoDrawComponent.init(searchId, subSearchId, rotation);
    this.primarySearchId = searchId;
    this.subSearchId = subSearchId;
    this.drawingRotation = rotation;
  }

  selectAll(state: boolean) {
    this.autoDrawComponent.selectAll(state);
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

import { Component, EventEmitter, OnDestroy, Output, ViewChild } from '@angular/core';

import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import { Match, SecondarySearchArea } from '@hcworkspace/shared/estimating/autocount/model';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { TranslocoService } from '@ngneat/transloco';
import { Subject, firstValueFrom } from 'rxjs';
import { filter, map } from 'rxjs/operators';
import { SearchResultService } from '../../application-services/search-result.service';
import { AutocountDrawComponent } from '../autocount-draw/autocount-draw.component';

@Component({
  selector: 'mep-autocount-review-in-grid',
  templateUrl: './autocount-review-in-grid.component.html',
  styleUrls: ['./autocount-review-in-grid.component.scss'],
  standalone: false
})
export class AutoCountReviewInGridComponent implements OnDestroy {
  @Output() close = new EventEmitter();
  @Output() defineSecondarySearchArea: EventEmitter<SecondarySearchArea> = new EventEmitter<SecondarySearchArea>();
  @ViewChild(AutocountDrawComponent) autoDrawComponent: AutocountDrawComponent;

  subSearchId: string;
  drawingRotation: number;

  readonly searchTitle$ = this.autocountFacade.selectedSearch$.pipe(
    map((searchResult) => this.searchResultService.getSearchTitle(searchResult))
  );
  readonly selectedSearchId$ = this.autocountFacade.selectedSearchId$;
  readonly selectedSearch$ = this.autocountFacade.selectedSearch$;
  readonly selectedSearchStartDate$ = this.selectedSearch$.pipe(
    map((search) => search?.startDate),
    filter((date) => date && !isNaN(new Date(date).getDate()))
  );
  readonly isAutomatedSearch$ = this.selectedSearch$.pipe(map((search) => search?.isAutomated));
  readonly dateTimeFormat = this.translocoService.translate('dateTimeFormat');
  readonly allUncountedMatchesSelected$ = this.autocountFacade.areAllUncountedMatchesSelected$;
  readonly isAnyMatchSelected$ = this.autocountFacade.isAnyUncountedMatchSelected$;
  readonly remainingSelectionCount$ = this.autocountFacade.remainingSelectionCount$;
  readonly uncountedMatches$ = this.autocountFacade.uncountedMatches$;

  private readonly unsubscribe$ = new Subject<void>();

  constructor(
    private autocountFacade: AutocountFacade,
    private mepDialogService: MepDialogService,
    private searchResultService: SearchResultService,
    private translocoService: TranslocoService
  ) {}

  init(searchId: string, subSearchId?: string, rotation: number = 0) {
    this.autoDrawComponent.init(searchId, subSearchId, rotation);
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

  async onDefineSecondarySearchArea(match: Match) {
    this.close.emit();

    this.defineSecondarySearchArea.emit({
      centerX: match.centerX,
      centerY: match.centerY,
      height: match.height,
      searchId: await firstValueFrom(this.selectedSearchId$),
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

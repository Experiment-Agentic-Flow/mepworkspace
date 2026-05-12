import { Component, computed, EventEmitter, Input, Output, ViewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { AutocountDrawComponent } from '../autocount-draw/autocount-draw.component';

@Component({
  selector: 'mep-autocount-review-panel',
  templateUrl: './autocount-review-panel.component.html',
  styleUrls: ['./autocount-review-panel.component.scss'],
  standalone: false,
})
export class AutocountReviewPanelComponent {
  @Input() primarySearchId: string;
  @Input() subSearchId: string;
  @Input() drawingRotation: number;

  @Output() close = new EventEmitter<void>();

  @ViewChild(AutocountDrawComponent) autoDrawComponent: AutocountDrawComponent;

  readonly selectedSearch = this.autocountFacade.selectedSearch;
  readonly allUncountedMatchesSelected$ = this.autocountFacade.areAllUncountedMatchesSelected$;
  readonly isAnyMatchSelected$ = this.autocountFacade.isAnyUncountedMatchSelected$;
  readonly uncountedMatches = toSignal(this.autocountFacade.uncountedMatches$);
  readonly selectedMatchesCount = computed(() => this.uncountedMatches()?.filter((m) => m.selected).length ?? 0);
  readonly totalMatchesCount = computed(() => this.uncountedMatches()?.length ?? 0);

  constructor(
    private autocountFacade: AutocountFacade,
    private mepDialogService: MepDialogService
  ) {}

  selectAll(state: boolean) {
    this.autoDrawComponent.selectAll(state);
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
}

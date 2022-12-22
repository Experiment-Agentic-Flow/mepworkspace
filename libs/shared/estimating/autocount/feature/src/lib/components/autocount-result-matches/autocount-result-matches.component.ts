import { Component, EventEmitter, Input, Output } from '@angular/core';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import { Match, MatchExtended, MatchSelection } from '@hcworkspace/shared/estimating/autocount/model';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';

@Component({
  selector: 'mep-autocount-result-matches',
  templateUrl: './autocount-result-matches.component.html',
  styleUrls: ['./autocount-result-matches.component.scss'],
})
export class AutocountResultMatchesComponent {
  @Input() searchId: string;
  @Input() subSearchId?: string;
  @Input() matches: MatchExtended[];
  @Output() defineSecondarySearchArea: EventEmitter<Match> = new EventEmitter<Match>();

  lastState: boolean = false;
  lastClicked: number = 0;

  constructor(private autocountFacade: AutocountFacade, private mepDialogService: MepDialogService) {}

  toggleSelected($event, index) {
    $event.preventDefault();

    this.lastState = this.matches[index].selected;

    const matchSelections: MatchSelection[] = [];
    if ($event.shiftKey) {
      //if shift is held iterate up or down the matches array and set them to the next state
      const upIndex = index > this.lastClicked ? index : this.lastClicked;
      const lowIndex = index <= this.lastClicked ? index : this.lastClicked;
      for (let i = lowIndex; i <= upIndex; i++) {
        matchSelections.push({
          searchId: this.subSearchId || this.searchId,
          className: this.matches[i].className,
          selected: !this.lastState,
        });
      }
      this.autocountFacade.updateSelectedMatches(matchSelections);
    } else {
      //just toggle the one match
      matchSelections.push({
        searchId: this.subSearchId || this.searchId,
        className: this.matches[index].className,
        selected: !this.matches[index].selected,
      });
      this.autocountFacade.updateSelectedMatches(matchSelections);
    }

    this.lastClicked = index;
  }

  onDefineSecondarySearchArea(match: Match) {
    this.defineSecondarySearchArea.emit(match);
  }

  onDeleteMatch(match: Match) {
    const deleteDialog = this.mepDialogService.deleteConfirmation();
    deleteDialog.afterClosed$.subscribe((deleteConfirmed) => {
      if (deleteConfirmed) {
        const matchesToDelete = [match.className];

        this.autocountFacade.deletePatternSearchMatches(
          this.subSearchId ? this.subSearchId : this.searchId,
          matchesToDelete
        );
      }
    });
  }
}

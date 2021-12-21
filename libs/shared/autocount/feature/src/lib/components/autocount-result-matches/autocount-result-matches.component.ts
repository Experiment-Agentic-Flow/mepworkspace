import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Match } from '@hcworkspace/shared/autocount/model';

@Component({
  selector: 'mep-autocount-result-matches',
  templateUrl: './autocount-result-matches.component.html',
  styleUrls: ['./autocount-result-matches.component.scss'],
})
export class AutocountResultMatchesComponent {
  @Input() matches: Match[];
  @Output() defineSecondarySearchArea: EventEmitter<Match> = new EventEmitter<Match>();

  lastState: boolean = false;
  lastClicked: number = 0;

  toggleSelected($event, index) {
    $event.preventDefault();

    this.lastState = this.matches[index].selected;

    if ($event.shiftKey) {
      //if shift is held iterate up or down the matches array and set them to the next state
      if (index > this.lastClicked) {
        for (var i = this.lastClicked; i <= index; i++) {
          this.matches[i].selected = !this.lastState;
        }
      } else {
        for (var j = this.lastClicked; j >= index; j--) {
          this.matches[j].selected = !this.lastState;
        }
      }
    } else {
      //just toggle the one match
      this.matches[index].selected = !this.matches[index].selected;
    }

    this.lastClicked = index;
  }

  onDefineSecondarySearchArea(match: Match) {
    this.defineSecondarySearchArea.emit(match);
  }
}

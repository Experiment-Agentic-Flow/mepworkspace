import { Component, Input } from '@angular/core';
import { SearchMatches } from '@hcworkspace/shared/autocount/model';

@Component({
  selector: 'mep-autocount-result-matches',
  templateUrl: './autocount-result-matches.component.html',
  styleUrls: ['./autocount-result-matches.component.scss'],
})
export class AutocountResultMatchesComponent {
  @Input() searchMatches: SearchMatches;
  filterMatch = (match) => !(this.searchMatches.matches && this.searchMatches.ignoreCounted && match.counted);
  lastState: boolean = false;
  lastClicked: number = 0;

  toggleSelected($event, index) {
    $event.preventDefault();

    const filteredMatches = this.searchMatches.matches.filter(this.filterMatch);

    this.lastState = filteredMatches[index].selected;

    if ($event.shiftKey) {
      //if shift is held iterate up or down the matches array and set them to the next state
      if (index > this.lastClicked) {
        for (var i = this.lastClicked; i <= index; i++) {
          filteredMatches[i].selected = !this.lastState;
        }
      } else {
        for (var j = this.lastClicked; j >= index; j--) {
          filteredMatches[j].selected = !this.lastState;
        }
      }
    } else {
      //just toggle the one match
      filteredMatches[index].selected = !filteredMatches[index].selected;
    }

    this.lastClicked = index;
  }
}

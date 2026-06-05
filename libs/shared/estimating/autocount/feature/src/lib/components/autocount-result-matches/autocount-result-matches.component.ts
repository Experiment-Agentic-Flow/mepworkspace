import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import {
  Match,
  MatchExtended,
  MatchSelection,
  PatternSearchArea,
} from '@hcworkspace/shared/estimating/autocount/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { AutocountImageService } from '../../application-services/autocount-image.service';

@Component({
  selector: 'mep-autocount-result-matches',
  templateUrl: './autocount-result-matches.component.html',
  styleUrls: ['./autocount-result-matches.component.scss'],
  standalone: false,
})
export class AutocountResultMatchesComponent implements OnChanges {
  @Input() searchId: string;
  @Input() subSearchId?: string;
  @Input() matches: MatchExtended[];
  @Input() drawingRotation: number;
  @Input() isAutomatedSearch: boolean = false;
  @Output() defineSecondarySearchArea: EventEmitter<Match> = new EventEmitter<Match>();

  lastState: boolean = false;
  lastClicked: number = 0;
  imgDataUrls: string[] = [];

  readonly autocountAI = this.featureFlagsApi.getFlagStatus('TruEst_LC_2DCanvas_AutoCountAI');

  constructor(
    private autocountFacade: AutocountFacade,
    private autocountImageService: AutocountImageService,
    private mepDialogService: MepDialogService,
    private readonly featureFlagsApi: FeatureFlagsApi
  ) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.matches) {
      this.imgDataUrls = [];
      this.addImages(this.matches);
    }
  }

  private addImages(matches: MatchExtended[]) {
    const selectedSearch = this.autocountFacade.selectedSearch();

    if (!selectedSearch) {
      return;
    }

    const patternSearchAreas = matches.map((match) => {
      return {
        patternHeight: match.height,
        patternWidth: match.width,
        patternX: match.centerX,
        patternY: match.centerY,
      } as PatternSearchArea;
    });

    const matchResultPadding = 50;

    this.autocountImageService
      .getCroppedImageDataURLs(patternSearchAreas, selectedSearch.url, matchResultPadding, this.drawingRotation)
      .then((item) => {
        this.imgDataUrls = item;
      });
  }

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

import { Component, EventEmitter, Input, Output } from '@angular/core';
import { AutocountFacade } from '@hcworkspace/shared/autocount/data-access';
import { Match, MatchExtended, SelectedMatch } from '@hcworkspace/shared/autocount/model';
import { TranslocoService } from '@ngneat/transloco';
import { dxButtonOptions } from 'devextreme/ui/button';
import { custom } from 'devextreme/ui/dialog';
import { featureScopeName } from '../../transloco.scope';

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
  @Output() updateMatchesList: EventEmitter<number> = new EventEmitter<number>();

  lastState: boolean = false;
  lastClicked: number = 0;

  private confirmationMessageTranslations;

  constructor(private autocountFacade: AutocountFacade, private translocoService: TranslocoService) {
    if (!this.confirmationMessageTranslations) {
      this.confirmationMessageTranslations = this.buildTranslationObject();
    }
  }

  toggleSelected($event, index) {
    $event.preventDefault();

    this.lastState = this.matches[index].selected;

    const selectedMatches: SelectedMatch[] = [];
    if ($event.shiftKey) {
      //if shift is held iterate up or down the matches array and set them to the next state
      const upIndex = index > this.lastClicked ? index : this.lastClicked;
      const lowIndex = index <= this.lastClicked ? index : this.lastClicked;
      for (let i = lowIndex; i <= upIndex; i++) {
        selectedMatches.push({
          searchId: this.searchId,
          subSearchId: this.subSearchId,
          className: this.matches[i].className,
          selected: !this.lastState,
        });
      }
      this.autocountFacade.updateSelectedMatches(selectedMatches);
    } else {
      //just toggle the one match
      selectedMatches.push({
        searchId: this.searchId,
        subSearchId: this.subSearchId,
        className: this.matches[index].className,
        selected: !this.matches[index].selected,
      });
      this.autocountFacade.updateSelectedMatches(selectedMatches);
    }

    this.lastClicked = index;
  }

  onDefineSecondarySearchArea(match: Match) {
    this.defineSecondarySearchArea.emit(match);
  }

  onDeleteMatch(match: Match) {
    const options = this.buildDxCustomMessageOptions();

    const deleteConfirmationMessageDx = custom(options);

    deleteConfirmationMessageDx.show().then((confirmation) => {
      if (confirmation) {
        const matchesToDelete = [match.className];

        this.autocountFacade.deletePatternSearchMatches(
          this.subSearchId ? this.subSearchId : this.searchId,
          matchesToDelete
        );

        this.removeMatches(matchesToDelete);

        this.updateMatchesList.emit(this.matches.length);
      }
    });
  }

  private removeMatches(classNamesToDelete: string[]) {
    classNamesToDelete.forEach((className) => {
      const indexToDelete = this.matches.findIndex((match) => match.className === className);
      this.matches.splice(indexToDelete, 1);
    });
  }

  private buildDxCustomMessageOptions() {
    const confirmButton: dxButtonOptions = {
      text: `${this.confirmationMessageTranslations.confirmButton}`,
      type: 'default',
      onClick: () => {
        return true;
      },
    };

    const cancelButton: dxButtonOptions = {
      text: `${this.confirmationMessageTranslations.cancelButton}`,
      type: 'danger',
      onClick: () => {
        return false;
      },
    };

    return {
      messageHtml: `<i>${this.confirmationMessageTranslations.content}</i>`,
      title: `${this.confirmationMessageTranslations.title}`,
      buttons: [cancelButton, confirmButton],
      dragEnabled: false,
    } as any;
  }

  private buildTranslationObject() {
    return {
      title: this.translocoService.translate(`${featureScopeName}.deleteConfirmation.title`),
      content: this.translocoService.translate(`${featureScopeName}.deleteConfirmation.content`),
      confirmButton: this.translocoService.translate(`${featureScopeName}.deleteConfirmation.confirmButton`),
      cancelButton: this.translocoService.translate(`${featureScopeName}.deleteConfirmation.cancelButton`),
    };
  }
}

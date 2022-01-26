import { Component, EventEmitter, Input, Output } from '@angular/core';
import { AutocountFacade } from '@hcworkspace/shared/autocount/data-access';
import { Match } from '@hcworkspace/shared/autocount/model';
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
  @Input() matches: Match[];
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

    if ($event.shiftKey) {
      //if shift is held iterate up or down the matches array and set them to the next state
      if (index > this.lastClicked) {
        for (var i = this.lastClicked; i <= index; i++) {
          this.autocountFacade.changeMatchSelection(
            this.matches[i].className,
            !this.lastState,
            this.searchId,
            this.subSearchId
          );
        }
      } else {
        for (var j = this.lastClicked; j >= index; j--) {
          this.autocountFacade.changeMatchSelection(
            this.matches[j].className,
            !this.lastState,
            this.searchId,
            this.subSearchId
          );
        }
      }
    } else {
      //just toggle the one match
      this.autocountFacade.changeMatchSelection(
        this.matches[index].className,
        !this.matches[index].selected,
        this.searchId,
        this.subSearchId
      );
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
      //this.matches.findIndex
      const matchToDelete = this.matches.find((match) => match.className === className);
      const indexToDelete = this.matches.indexOf(matchToDelete);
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

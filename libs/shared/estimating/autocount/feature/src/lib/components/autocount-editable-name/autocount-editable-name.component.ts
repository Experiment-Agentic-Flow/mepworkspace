import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import { SearchResult } from '@hcworkspace/shared/estimating/autocount/model';
import { MepEditableFieldComponent } from '@hcworkspace/shared/user-interface/mep-editable-field';
import { TranslocoDirective } from '@jsverse/transloco';

@Component({
  selector: 'mep-autocount-editable-name',
  imports: [TranslocoDirective, MepEditableFieldComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t; read: 'autoCount.editable'">
      <mep-editable-field
        [fieldValue]="searchName()"
        [textStyle]="textStyle()"
        [placeholder]="t('placeholderName')"
        (onSave)="onSaveSearchName($event)"
        (toggleEditing)="toggleEditing.emit($event)"
        [maxWidth]="250"
      ></mep-editable-field>
    </ng-container>
  `,
  styleUrl: './autocount-editable-name.component.scss',
})
export class AutoCountEditableNameComponent {
  /** The primary or secondary search for which the name can be edited. */
  readonly search = input.required<SearchResult>();
  readonly primarySearchId = input.required<string>();
  readonly textStyle = input<'h3text' | 'h5text' | 'h6text'>('h3text');

  readonly toggleEditing = output<boolean>();

  readonly searchName = computed(() => this.search()?.name);

  constructor(private autocountFacade: AutocountFacade) {}

  onSaveSearchName(newName: string) {
    const inputValue = newName.trim();

    if (inputValue !== this.searchName()) {
      const primarySearchId = this.primarySearchId();
      const searchId = this.search().searchId;

      const isSecondary = primarySearchId !== searchId;
      if (isSecondary) {
        this.autocountFacade.patchSubSearch(primarySearchId, searchId, { name: inputValue });
      } else {
        this.autocountFacade.patchSearch(searchId, { name: inputValue });
      }
    }
  }
}

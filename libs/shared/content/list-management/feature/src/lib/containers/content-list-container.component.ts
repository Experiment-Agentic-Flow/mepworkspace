import { Component, Input, OnDestroy, OnInit, output, Signal, signal, ChangeDetectionStrategy } from '@angular/core';
import {
  ContentListFacade,
  ContentListManagementFacade,
  ContextFacade,
} from '@hcworkspace/shared/content/list-management/data-access';
import { ContentListOptions, ImportOption } from '@hcworkspace/shared/content/list-management/model';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'mep-content-list-container',
  templateUrl: './content-list-container.component.html',
  styleUrls: ['./content-list-container.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ContentListContainerComponent implements OnInit, OnDestroy {
  @Input() options: ContentListOptions;
  importItemsClicked = output<ImportOption>();
  isAddListItemOpened = false;
  isEditingItem = false;
  isSanitizedContentShown: Signal<boolean> = signal(false);

  private unsubscribe$ = new Subject<void>();

  constructor(
    private contentListFacade: ContentListFacade,
    private contentListManagementFacade: ContentListManagementFacade,
    private contextFacade: ContextFacade
  ) {}

  ngOnInit() {
    if (!this.options) {
      throw new Error('Content list options have not been provided');
    }

    if (!this.options.listItemOptions.columnOptions?.length)
      throw new Error("Specified content list item options is missing property 'columnOptions'");

    this.contextFacade.showOrderedContent();

    this.options.refresh?.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.contentListFacade.loadLists(this.options.categories);
    });

    this.isSanitizedContentShown = this.contextFacade.isSanitizedContentShown;
  }

  onAddListItemClicked() {
    this.isAddListItemOpened = true;
  }

  onItemEditingChanged(isEditingItem: boolean) {
    this.isEditingItem = isEditingItem;
  }

  onImportItemsClicked(importOptionSelected: ImportOption) {
    this.importItemsClicked.emit(importOptionSelected);
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();

    if (this.contextFacade.isSanitizedContentShown()) {
      this.contentListManagementFacade.clearState();
    }
  }
}

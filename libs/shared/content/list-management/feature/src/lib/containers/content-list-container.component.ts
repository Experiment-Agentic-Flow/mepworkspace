import { Component, EventEmitter, Input, OnDestroy, OnInit, Output, Signal, signal } from '@angular/core';
import {
  ContentListFacade,
  ContentListManagementFacade,
  ContextFacade,
  ScopeService,
} from '@hcworkspace/shared/content/list-management/data-access';
import { ContentListOptions } from '@hcworkspace/shared/content/list-management/model';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'mep-content-list-container',
  templateUrl: './content-list-container.component.html',
  styleUrls: ['./content-list-container.component.scss'],
  standalone: false,
})
export class ContentListContainerComponent implements OnInit, OnDestroy {
  @Input() options: ContentListOptions;
  @Output() importItemsClicked: EventEmitter<void> = new EventEmitter();
  isAddListItemOpened = false;
  isEditingItem = false;
  isSanitizedContentShown: Signal<boolean> = signal(false);

  private unsubscribe$ = new Subject<void>();

  constructor(
    private scopeService: ScopeService,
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

    if (this.options.listItemOptions.isReorderingEnabled()) {
      this.contextFacade.showOrderedContent();
    }

    this.scopeService.setScope(this.options.scope);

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

  onImportItemsClicked() {
    this.importItemsClicked.emit();
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();

    if (this.contextFacade.isSanitizedContentShown()) {
      this.contentListManagementFacade.clearState();
    }
  }
}

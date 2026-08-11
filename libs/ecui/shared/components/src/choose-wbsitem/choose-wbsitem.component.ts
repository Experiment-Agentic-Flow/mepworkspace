import {
  Component,
  OnInit,
  EventEmitter,
  Input,
  Output,
  ViewChild,
  ElementRef,
  OnDestroy,
  OnChanges,
  SimpleChanges,
  ChangeDetectionStrategy,
} from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { Subject, of } from 'rxjs';
import { takeUntil, take } from 'rxjs/operators';
import { WbsLoadSaveService } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { FieldPath, FocusHelper, TranslationLanguageChanged } from '@hcworkspace/ecui/utils-common';
import { ChangeType } from '@hcworkspace/ecui/utils-common-model';
import {
  SnackbarEntryActionType,
  SnackbarEntryMessageType,
  SnackbarService,
  KeyboardEventKey,
  SearchState,
  EmptyStateData,
  ModalAdapterComponent,
} from '@hcworkspace/ecui/ui-common';
import { UserAppSettingManager } from '@hcworkspace/ecui/ui-common';
import { UserAppChooseWbsItem, UserDataModelValue } from '@hcworkspace/ecui/ui-common-model';
import {
  BrowserListWbsItem,
  WbsHierarchy,
  WbsItem,
} from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { WbsItemsBrowser } from '@hcworkspace/ecui/shared/work-breakdown-structures/feature';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'twineworkspace-choose-wbsitem',
  templateUrl: './choose-wbsitem.component.html',
  styleUrls: ['./choose-wbsitem.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ChooseWbsItemComponent implements OnInit, OnChanges, OnDestroy, ModalAdapterComponent {
  @Input() wbsHierarchyId: string;
  @Input() initialWbsItemId: string;
  @Input() isUnassignedWbsItem: boolean;
  @Output() cancelClicked = new EventEmitter();
  @Output() okClicked = new EventEmitter<string>();

  loading = true;
  allWbsItems: WbsItem[];

  wbsNone = '';
  wbsListLabel = '';
  searchResultsLabel = '';
  wbsListResultsLabel = '';
  showingWbsListSearchResults = false;
  wbsItemsBrowser: WbsItemsBrowser;
  focusHelper = new FocusHelper();

  wbsHierarchy: WbsHierarchy = new WbsHierarchy();
  displayedWbsItems: BrowserListWbsItem[] = [];
  flatWbsItems: BrowserListWbsItem[] = [];
  leafWbsHierarchyId: string;
  selectedWbsItem: BrowserListWbsItem;
  selectedParentWbsItems: BrowserListWbsItem[] = [];
  selectedWbsItemId: string;
  private unsubscribe = new Subject<void>();

  searchState = new SearchState();
  emptyStateDataForWbsItems = new EmptyStateData();
  private translationLanguageChanged: TranslationLanguageChanged;

  constructor(
    private wbsLoadSave: WbsLoadSaveService,
    private userAppSettingManager: UserAppSettingManager,
    private translation: TranslocoService,
    private readonly snackbarService: SnackbarService
  ) {
    this.loading = true;

    this.wbsItemsBrowser = new WbsItemsBrowser(translation);

    this.initializeEmptyState();

    this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());

    this.wbsLoadSaveSetup();
  }

  wbsLoadSaveSetup() {
    this.wbsLoadSave.wbsHierarchyUpdated$.pipe(takeUntil(this.unsubscribe)).subscribe((update) => {
      if (update) {
        this.wbsHierarchyChangeNotified(update.wbsHierarchy.id, ChangeType.Update);
      }
    });

    this.wbsLoadSave.wbsTypeUpdated$.pipe(takeUntil(this.unsubscribe)).subscribe((update) => {
      if (update) {
        this.wbsTypeChangeNotified(update.wbsType.id, ChangeType.Update);
      }
    });

    this.wbsLoadSave.wbsItemUpdated$.pipe(takeUntil(this.unsubscribe)).subscribe((update) => {
      if (update) {
        this.wbsItemChangeNotified(update.wbsItem.wbsType.id, update.wbsItem.id, ChangeType.Update);
      }
    });

    this.wbsLoadSave.wbsHierarchyDeleted$.pipe(takeUntil(this.unsubscribe)).subscribe((deleteId) => {
      if (deleteId) {
        this.wbsHierarchyChangeNotified(deleteId, ChangeType.Delete);
      }
    });

    this.wbsLoadSave.wbsItemDeleted$.pipe(takeUntil(this.unsubscribe)).subscribe((deleted) => {
      if (deleted) {
        this.wbsItemChangeNotified(deleted.wbsTypeId, deleted.wbsItemId, ChangeType.Delete);
      }
    });
  }

  wbsHierarchyChangeNotified(wbsHierarchyId: string, changeType: ChangeType) {
    // we assume that this will be an estimate-level wbs
    if (changeType == ChangeType.Delete) {
      this.wbsHierarchy = new WbsHierarchy();
      this.initializeFromWbsHierarchy();
    } else if (changeType == ChangeType.Update) {
      this.wbsLoadSave.getWbsHierarchy(wbsHierarchyId).subscribe((wbsHierarchy) => {
        this.wbsHierarchy = wbsHierarchy;
        this.initializeFromWbsHierarchy();
      });
    }
  }

  wbsTypeChangeNotified(wbsHierarchyId: string, changeType: ChangeType) {
    // we assume that this will be an estimate-level wbs
    if (changeType == ChangeType.Update) {
      this.wbsLoadSave.getWbsHierarchy(wbsHierarchyId).subscribe((wbsHierarchy) => {
        this.wbsHierarchy = wbsHierarchy;
        this.initializeFromWbsHierarchy();
      });
    }
  }

  wbsItemChangeNotified(wbsTypeId: string, wbsItemId: string, changeType: ChangeType) {
    if (this.wbsHierarchy.matchesAnyId(wbsTypeId)) {
      this.initializeFromWbsHierarchy();
    }
  }

  initSucceeded(wbsHierarchy: WbsHierarchy) {
    this.selectedWbsItemId = this.isUnassignedWbsItem ? WbsHierarchy.noneWbsId : this.initialWbsItemId;
    this.wbsHierarchy = wbsHierarchy;
    this.initializeFromWbsHierarchy();

    const selected = this.flatWbsItems.find((wi) => wi.id == this.selectedWbsItemId);
    if (selected) {
      this.selectedWbsItemChanged(selected);
    }

    this.loading = false;
    this.focusHelper.requestFocusOnId('choose-wbsitem-search-combobox' + 'TextInput');
  }

  initFailed(error: HttpErrorResponse) {
    this.wbsHierarchy = new WbsHierarchy();
    this.showSnackbar(this.translate('chooseWbsItemBrowser.failedToLoadWbsHierarchy'), SnackbarEntryMessageType.Error);
    this.loading = false;
  }

  // required by Modal Adapter
  init(initialization: { wbsHierarchyId: string; initialWbsItemId: string; isUnassignedWbsItem: boolean }) {
    const wbsHierarchyIdChanged = this.wbsHierarchyId !== initialization.wbsHierarchyId;

    this.wbsHierarchyId = initialization.wbsHierarchyId;
    this.isUnassignedWbsItem = initialization.isUnassignedWbsItem;
    this.initialWbsItemId = initialization.initialWbsItemId;

    // if the wbsHierarchyId has not changed, then we don't need to reload it
    const observable = wbsHierarchyIdChanged
      ? this.wbsLoadSave.getWbsHierarchy(this.wbsHierarchyId)
      : of(this.wbsHierarchy);

    observable.pipe(take(1)).subscribe({
      next: (wbsHierarchy) => {
        this.initSucceeded(wbsHierarchy);
      },
      error: (error: HttpErrorResponse) => {
        this.initFailed(error);
      },
    });
  }

  ngOnInit() {
    this.userAppSettingManager
      .getSettingByKeys(FieldPath.nameof<UserDataModelValue>('chooseWbsItem'))
      .pipe(take(1))
      .subscribe((chooseWbsItem: UserAppChooseWbsItem) => {
        this.loadAppDataSettings(chooseWbsItem);
      });
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes && Object.keys(changes).length) {
      this.init({
        wbsHierarchyId: this.wbsHierarchyId,
        initialWbsItemId: this.initialWbsItemId,
        isUnassignedWbsItem: this.isUnassignedWbsItem,
      });
    }
  }

  ngAfterViewChecked() {
    this.focusHelper.setFocusOnPendingId();
  }

  initializeEmptyState() {
    this.emptyStateDataForWbsItems = this.wbsItemsBrowser.initializeEmptyState(this.loading);
  }

  public onWbsItemDoubleClicked(clickedBrowserListWbsItem: BrowserListWbsItem) {
    this.selectedWbsItemChanged(clickedBrowserListWbsItem);
    this.okClicked.emit(this.selectedWbsItem.isUnassignedWbsItem ? '' : this.selectedWbsItem.id);
  }

  public onWbsItemClicked(clickedBrowserListWbsItem: BrowserListWbsItem) {
    this.selectedWbsItemChanged(clickedBrowserListWbsItem);
  }

  public selectedWbsItemChanged(newlySelectedWbsItem: BrowserListWbsItem) {
    if (this.selectedWbsItem) {
      this.selectedWbsItem.isSelected = false;
    }

    this.selectedParentWbsItems.forEach((spw) => (spw.isSelected = false));
    if (newlySelectedWbsItem.parentWbsItemId) {
      this.parentWbsItemSelection(newlySelectedWbsItem.parentWbsItemId);
    }

    newlySelectedWbsItem.isSelected = true;

    this.selectedWbsItem = newlySelectedWbsItem;
    this.selectedWbsItemId = this.selectedWbsItem.id;

    this.initializeEmptyState();
  }

  initializeFromWbsHierarchy() {
    this.allWbsItems = [];
    this.wbsHierarchy.wbsTypes.forEach((wt) => wt.wbsItems.forEach((wi) => this.allWbsItems.push(wi)));
    this.wbsHierarchy.wbsTypes.forEach((wt) => {
      if (!wt.wbsItems) {
        wt.wbsItems = this.allWbsItems.filter((wi) => wi.wbsType.id == wt.id);
      }
    });

    if (this.wbsHierarchy.wbsTypes.length) {
      this.leafWbsHierarchyId = this.wbsHierarchy.wbsTypes.last().id;
    }

    this.browseByWbsHierarchy();
  }

  loadAppDataSettings(chooseWbsItem: UserAppChooseWbsItem) {
    const appData = chooseWbsItem ?? ({} as UserAppChooseWbsItem);
    this.searchState.matchCase = appData?.search?.matchCase ?? false;
    this.searchState.matchWholeWord = appData?.search?.matchWholeWord ?? false;
    this.searchState.recentTexts = appData?.search?.recentTexts ?? [];
  }

  writeAppDataSettings() {
    let userAppChooseWbsItem: UserAppChooseWbsItem = {
      search: {
        matchCase: this.searchState.matchCase,
        matchWholeWord: this.searchState.matchWholeWord,
        recentTexts: this.searchState.recentTexts,
      },
    };

    // we are sending only the addItemsToEstimateBrowser part for updating.
    this.userAppSettingManager.setSettingByKeys(
      userAppChooseWbsItem,
      FieldPath.nameof<UserDataModelValue>('chooseWbsItem')
    );
  }

  browseByWbsHierarchy() {
    this.searchTextClear();

    this.wbsListLabel = this.wbsHierarchy.name;

    this.selectedWbsItem = undefined;

    this.wbsItemsBrowser.browseByWbsHierarchy(this.wbsHierarchy);
    this.displayedWbsItems = this.wbsItemsBrowser.displayedWbsItems;
    this.flatWbsItems = this.wbsItemsBrowser.flatWbsItems;

    const selectedBrowserListWbsItem = this.flatWbsItems.find((wi) => wi.id === this.selectedWbsItemId);

    // delesect the old selection
    if (this.selectedWbsItem) {
      this.selectedWbsItem.isSelected = false;
    }

    // deselect any parents
    this.selectedParentWbsItems.forEach((spw) => (spw.isSelected = false));

    this.selectedWbsItem = selectedBrowserListWbsItem;

    if (!selectedBrowserListWbsItem) {
      this.selectedWbsItemId = '';
    } else {
      // reselect
      selectedBrowserListWbsItem.isSelected = true;

      // reselect parents
      if (selectedBrowserListWbsItem.parentWbsItemId) {
        this.parentWbsItemSelection(selectedBrowserListWbsItem.parentWbsItemId);

        // remember this setting
        this.selectedWbsItemId = selectedBrowserListWbsItem.id;
      }
    }

    this.initializeEmptyState();
  }

  languageChanged() {
    this.searchResultsLabel = this.translateBrowserKey('searchResultsLabel');
    this.wbsNone = this.translateBrowserKey('noneWbsItem');
    this.wbsItemsBrowser.languageChanged();
  }

  private translate(key: string, params?: Record<string, unknown>, lang?: string) {
    if (this.translation) {
      return this.translation.translate(key, params, lang);
    }

    return key;
  }

  private translateBrowserKey(key: string, params?: Record<string, unknown>, lang?: string) {
    return this.translate('itemsOrAssembliesBrowser.' + key, params, lang);
  }

  ngOnDestroy() {
    this.unsubscribe.next();
    this.unsubscribe.complete();
    if (this.translationLanguageChanged) {
      this.translationLanguageChanged.destroy();
    }
  }

  parentWbsItemSelection(parentId: string) {
    const parentEstWbsItem = this.flatWbsItems.find((fw) => fw.id === parentId);
    if (parentEstWbsItem) {
      this.selectedParentWbsItems.push(parentEstWbsItem);
      parentEstWbsItem.isSelected = true;
      parentEstWbsItem.isExpanded = true;
      if (parentEstWbsItem.parentWbsItemId) {
        this.parentWbsItemSelection(parentEstWbsItem.parentWbsItemId);
      }
    }
  }

  showSnackbar(
    message: string,
    messageType = SnackbarEntryMessageType.Success,
    actionType = SnackbarEntryActionType.None
  ) {
    this.snackbarService.show('Choose WbsItem', messageType, message, actionType);
  }

  onConfirmDialog() {
    let selectedWbsItemId = this.selectedWbsItem?.isUnassignedWbsItem ? '' : this.selectedWbsItemId;
    this.okClicked.emit(selectedWbsItemId);
  }

  onCancelDialog() {
    this.cancelClicked.emit();
  }

  get confirmButtonDisabled() {
    return !this.selectedWbsItem;
  }

  formatSearchLabel() {
    if (this.showingWbsListSearchResults) {
      this.wbsListResultsLabel = this.searchResultsLabel;
    } else {
      this.wbsListResultsLabel = '';
    }
  }

  get searchText(): string {
    return this.searchState.searchInputText;
  }

  set searchText(value: string) {
    this.searchState.searchInputText = value;
  }

  onSearchedTextChanged(text: string) {
    this.searchState.onSearchedTextChanged(text);
    if (text) {
      this.onSearchGo();
    } else {
      this.onSearchClear();
    }
  }

  onSearchEnterPressed(text: string) {
    this.onSearchedTextChanged(text);
  }

  onSearchMatchCaseClicked() {
    this.searchState.onMatchCaseClicked();
    this.onSearchGo();
  }

  onSearchMatchWholeWordClicked() {
    this.searchState.onMatchWholeWordClicked();
    this.onSearchGo();
  }

  onSearchGo() {
    if (this.searchText.trim()) {
      this.searchState.addToRecentText(this.searchText);
      this.onSearchWbsItems();
      this.initializeEmptyState();
    }
  }

  onSearchWbsItems() {
    this.displayedWbsItems = this.wbsItemsBrowser.setSearchState(this.searchState);
    this.showingWbsListSearchResults = true;
    this.formatSearchLabel();
  }

  get searchButtonDisabled(): boolean {
    return !this.searchText?.trim();
  }

  get searchClearButtonDisabled(): boolean {
    return !this.showingWbsListSearchResults;
  }

  onSearchClear() {
    this.searchTextClear();
    this.browseByWbsHierarchy();
  }

  searchTextClear() {
    if (this.searchText) {
      this.searchText = '';
    }

    if (this.showingWbsListSearchResults) {
      this.showingWbsListSearchResults = false;
      this.formatSearchLabel();
    }

    this.initializeEmptyState();
  }

  dialogKeyUp(event: KeyboardEvent) {
    switch (event.key) {
      case KeyboardEventKey.Escape:
        this.onCancelDialog();
        break;
    }
  }
}

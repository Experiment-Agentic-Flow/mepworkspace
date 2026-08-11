import {
  Component,
  Input,
  OnInit,
  ViewChild,
  OnDestroy,
  Output,
  EventEmitter,
  ChangeDetectionStrategy,
} from '@angular/core';
import {
  AssembliesFacade,
  Assembly,
  AssemblyMemberDto,
  LibraryData as LibraryDataVM,
} from '@hcworkspace/ecui/shared/cost-library/data-access';
import { FieldPath, FieldUtils, TranslationLanguageChanged } from '@hcworkspace/ecui/utils-common';
import { DataType } from '@hcworkspace/ecui/utils-common-model';
import { TranslocoService } from '@jsverse/transloco';
import { takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import {
  KeyboardEventKey,
  MoreKeys,
  SortingColumnHeadersLogic,
  SnackbarEntryActionType,
  SnackbarEntryMessageType,
  DropdownItem,
  SnackbarService,
  BsConfirmModalComponent,
  ConfirmModalData,
  EmptyStateData,
  SearchState,
} from '@hcworkspace/ecui/ui-common';
import { AssemblyDto } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { Router } from '@angular/router';
import {
  BrowserListWbsItem,
  WbsItem,
  WbsTypeClients,
  WbsHierarchy,
} from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { WbsItemsBrowser } from '@hcworkspace/ecui/shared/work-breakdown-structures/feature';
import { cloneDeep } from 'lodash';
import { Guid } from 'guid-typescript';
import { Variable } from '@hcworkspace/ecui/shared/formulas/model';

@Component({
  selector: 'twineworkspace-assemblies-container',
  templateUrl: './assemblies-container.component.html',
  styleUrls: ['./assemblies-container.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class AssembliesContainerComponent implements OnInit, OnDestroy {
  // Also used as snackbar id
  static readonly constRouter = 'Assembly';

  browseByWbsHierarchy: WbsHierarchy;
  wbsHierarchies: WbsHierarchy[] = [];
  wbsHierarchiesAndNone: WbsHierarchy[] = [];
  flatBrowserListWbsItems: BrowserListWbsItem[] = [];
  allWbsItems: WbsItem[] = [];
  selectedWbsItem: WbsItem;
  wbsItemsBrowser: WbsItemsBrowser;
  showingSearchResults = false;
  leafWbsHierarchyId = '';
  displayedWbsItems: BrowserListWbsItem[] = [];
  emptyStateData = new EmptyStateData();
  emptyStateDataForWbsItems = new EmptyStateData();
  assemblyListCountLabel = '';
  wbsListResultsLabel = '';
  assemblyListResultsLabel = '';
  searchResultsLabel = '';

  @ViewChild('assemblyDeleteConfirmModal') assemblyDeleteConfirmModal: BsConfirmModalComponent;
  @Input() costLibraryId: string;
  @Input() library: LibraryDataVM;
  @Input('wbsHierarchies') set set_wbsHierarchies(value: WbsHierarchy[]) {
    this.wbsHierarchies = value ?? [];

    this.initializeFromWbsHierarchies(this.wbsHierarchies);

    if (this.browseByWbsHierarchyId != undefined) {
      if (
        this.browseByWbsHierarchyId &&
        !this.wbsHierarchiesAndNone.some((wh) => wh.id == this.browseByWbsHierarchyId)
      ) {
        this.browseByWbsHierarchyId = this.wbsHierarchiesAndNone[0].id;
      }

      this.browseByWbsChanged(this.browseByWbsHierarchyId, true);
    }
  }

  browseByWbsHierarchyId: string;
  @Input('browseByWbsHierarchyId') set set_browseByWbsHierarchyId(value: string) {
    this.browseByWbsHierarchyId = value ? value : WbsHierarchy.noneWbsId;
    if (this.wbsHierarchiesAndNone.length === 0) {
      this.initializeFromWbsHierarchies(this.wbsHierarchies);
    }

    this.browseByWbsChanged(this.browseByWbsHierarchyId, true);
  }

  selectedWbsItemId: string;
  @Input('selectedWbsItemId') set set_selectedWbsItemId(value: string) {
    this.selectedWbsItemId = value;

    if (this.wbsHierarchiesAndNone.length === 0) {
      this.initializeFromWbsHierarchies(this.wbsHierarchies);
    }

    this.setSelectedWbsItemById(this.selectedWbsItemId);
  }

  isLoading = true;
  assemblies: AssemblyDto[] = [];
  assemblyRows: Assembly[] = [];
  columnHeadersLogic: SortingColumnHeadersLogic<Assembly>;
  menuItems: DropdownItem[] = [];
  idRemoving: string;
  deleteAssemblyhasDetails: boolean;
  unsubscribe = new Subject<void>();
  private translationLanguageChanged: TranslationLanguageChanged;

  @Output() browseByWbsHierarchyChanged = new EventEmitter<string>();
  @Output() browserWbsItemClicked = new EventEmitter<string>();
  @Output() edit = new EventEmitter<Assembly>();

  constructor(
    private assembliesFacade: AssembliesFacade,
    private readonly translation: TranslocoService,
    private readonly _snackbarService: SnackbarService,
    private router: Router
  ) {
    this.wbsItemsBrowser = new WbsItemsBrowser(translation);

    this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());

    this.columnHeadersLogic = new SortingColumnHeadersLogic<Assembly>();
    this.columnHeadersLogic.addSort(FieldPath.nameof<AssemblyDto>('description'), DataType.String);
    this.languageChanged();
  }

  languageChanged() {
    this.searchResultsLabel = this.translation.translate('itemsOrAssembliesBrowser.searchResultsLabel');
    this.assemblyListCountLabel = this.translation.translate('itemsOrAssembliesBrowser.assemblyCountLabel');
    this.wbsItemsBrowser.languageChanged();
  }

  ngOnInit() {
    this.initializeEmptyState();
    this.assembliesFacade.loadAssembliesByLibraryId(this.costLibraryId);

    this.assembliesFacade.assembliesByLibraryId$.subscribe((allAssemblies) => {
      if (allAssemblies) {
        this.initFromAssemblies(allAssemblies);
      }
    });

    this.assembliesFacade.loaded$.subscribe((result) => {
      if (result) {
        setTimeout(() => {
          this.isLoading = false;
          this.initializeEmptyState();
        }, 1000);
      }
    });

    this.assembliesFacade.error$.pipe(takeUntil(this.unsubscribe)).subscribe((error) => {
      if (error) {
        this.showSnackbar(
          this.translation.translate('errorMessageForServiceFailures.updatingItem'),
          SnackbarEntryActionType.None,
          SnackbarEntryMessageType.Error
        );
      }
    });

    this.assembliesFacade.loadAssembliesError$.pipe(takeUntil(this.unsubscribe)).subscribe((error) => {
      if (error) {
        this.router.navigate([localStorage.getItem('selectedFeature')], { queryParams: { isNotFound: true } });
        this.showSnackbar(
          this.translation.translate('errorMessageForServiceFailures.loadAllAssemblies'),
          SnackbarEntryActionType.None,
          SnackbarEntryMessageType.Error
        );
      }
    });

    this.assembliesFacade.deletedAssemblyId$.pipe(takeUntil(this.unsubscribe)).subscribe((deletedAssemblyId) => {
      if (deletedAssemblyId) {
        this.initFromAssemblies(this.assemblies.filter((a) => a.id != deletedAssemblyId));

        this.showSnackbar(
          this.translation.translate('costLibrary.assembliesContainer.deleteSuccess'),
          SnackbarEntryActionType.None,
          SnackbarEntryMessageType.Success
        );
      }
    });

    this.assembliesFacade.deleteAssemblyError$.pipe(takeUntil(this.unsubscribe)).subscribe((error) => {
      if (error) {
        this.showSnackbar(
          this.translation.translate('errorMessageForServiceFailures.deletingAssembly'),
          SnackbarEntryActionType.None,
          SnackbarEntryMessageType.Error
        );
      }
    });

    this.assembliesFacade.createdAssembly$.pipe(takeUntil(this.unsubscribe)).subscribe((createdAssembly) => {
      if (createdAssembly) {
        const assemblies = [...this.assemblies]; // work on a copy
        const updated = assemblies.find((a) => a.id == createdAssembly.id);
        if (updated) {
          assemblies.replace(updated, createdAssembly);
        } else {
          assemblies.push(createdAssembly);
        }

        this.initFromAssemblies(assemblies);

        this.showSnackbar(
          this.translation.translate('costLibrary.assembliesContainer.duplicateSuccess'),
          SnackbarEntryActionType.None,
          SnackbarEntryMessageType.Success
        );
      }
    });

    this.assembliesFacade.createAssemblyError$.pipe(takeUntil(this.unsubscribe)).subscribe((error) => {
      if (error && error['status'] !== 404) {
        this.showSnackbar(
          this.translation.translate('costLibrary.assembliesContainer.duplicateFailure'),
          SnackbarEntryActionType.None,
          SnackbarEntryMessageType.Error
        );
      }
    });

    this.menuItems.clear();
    let moreMenuItems = new DropdownItem(this.translation.translate('duplicate'));
    moreMenuItems.key = MoreKeys.Duplicate;
    this.menuItems.push(moreMenuItems);
    // Delete is the last
    moreMenuItems = new DropdownItem(this.translation.translate('delete'));
    moreMenuItems.key = MoreKeys.Delete;
    this.menuItems.push(moreMenuItems);
  }

  ngOnDestroy() {
    this.assembliesFacade.clearDeletedAssembly();
    this.translationLanguageChanged.destroy();

    this.unsubscribe.next();
    this.unsubscribe.complete();
  }

  initFromAssemblies(assembliesData: AssemblyDto[]) {
    this.assemblies = assembliesData;
    this.buildAssemblyRows(this.assemblies);

    if (this.selectedWbsItemId) {
      this.setSelectedWbsItemById(this.selectedWbsItemId);
    }
  }

  buildAssemblyRows(assemblies: AssemblyDto[]) {
    this.assemblyRows = assemblies.map((dto) => {
      const assembly = new Assembly();
      assembly.loadFromDto(dto, this.allWbsItems, []);
      return assembly;
    });

    this.columnHeadersLogic.rows = this.assemblyRows;
    this.columnHeadersLogic.sortRows();
  }

  resortedRows(fieldName: string) {
    // force angular to refresh with a new array
    this.assemblyRows = [...this.columnHeadersLogic.rows];
  }

  navigateToAssembly(id: string) {
    const assemblyDto = this.assemblies.find((assembly) => assembly.id === id);
    const assembly = new Assembly();
    const systemWbsItems = [];
    this.library.wbsHierarchies.forEach((wh) =>
      wh.wbsTypes.forEach((wt) => wt.wbsItems.forEach((wi) => systemWbsItems.push(wi)))
    );
    assembly.loadFromDto(assemblyDto, systemWbsItems, this.library.items);
    this.edit.emit(assembly);
  }

  onKeyPress(event: KeyboardEvent) {
    if (event.key === KeyboardEventKey.Space) {
      event.preventDefault();
      event.stopPropagation();
    }
  }

  cloneAssembly(assembly: AssemblyDto): AssemblyDto {
    let newAssembly = new AssemblyDto();
    newAssembly = cloneDeep(assembly);
    newAssembly.id = undefined;
    newAssembly.originalId = assembly.id;
    if (assembly.members) {
      newAssembly.members = assembly.members.map((m) => {
        const newAssemblyMember = new AssemblyMemberDto();
        Object.assign(newAssemblyMember, m);
        newAssemblyMember.id = Guid.create().toString();
        return newAssemblyMember;
      });
    }

    if (assembly.variables) {
      newAssembly.variables = assembly.variables.map((v) => {
        const newAssemblyVariable = Variable.clone(v);
        newAssemblyVariable.id = Guid.create().toString();
        return newAssemblyVariable;
      });
    }

    return newAssembly;
  }

  moreClicked(key: string, assemblyId: string) {
    if (key === MoreKeys.Delete) {
      this.idRemoving = assemblyId;
      this.checkForHasDetails(assemblyId);
      if (this.deleteAssemblyhasDetails) {
        this.showAssemblyDeleteConfirmModal();
      } else {
        this.assembliesFacade.deleteAssembly(assemblyId);
      }
    }

    if (key === MoreKeys.Duplicate) {
      const assembly = this.assemblies.find((a) => a.id === assemblyId);
      const duplicateAssembly = this.cloneAssembly(assembly);
      duplicateAssembly.description = FieldUtils.getCopyOfName(
        duplicateAssembly.description,
        this.assemblies.map((e) => e.description),
        AssemblyDto.constraints.description.maxLength,
        this.translation.translate('copyOf'),
        this.translation.translate('copyCountOf')
      );

      this.assembliesFacade.addAssembly(duplicateAssembly);
    }
  }

  get isBrowseByWbsNone(): boolean {
    return this.browseByWbsHierarchyId === WbsHierarchy.noneWbsId;
  }

  initializeFromWbsHierarchies(wbsHierarchies: WbsHierarchy[]) {
    this.wbsHierarchies = wbsHierarchies.filter((wh) => wh.wbsTypeClient === WbsTypeClients.system && wh.isOnline);
    this.wbsHierarchiesAndNone = [...this.wbsHierarchies, this.wbsItemsBrowser.createNoneWbsHierarchy()];
  }

  setSelectedWbsItemById(wbsItemId: string) {
    const selectedWbsItem = this.flatBrowserListWbsItems.find((wi) => wi.id == wbsItemId);

    this.wbsItemsBrowser.setSelectedWbsItemById(wbsItemId);
    this.selectedWbsItemId = wbsItemId;

    this.setSelectedWbsItem(selectedWbsItem);
  }

  // this is invoked by a user action
  onBrowseByWbsChanged(wbsHierarchyId: string) {
    // tell the cost library component what the user selected  (it will want to save the user change to settings)
    this.browseByWbsHierarchyChanged.emit(wbsHierarchyId);

    this.browseByWbsChanged(wbsHierarchyId);
  }

  browseByWbsChanged(wbsHierarchyId: string, refresh: boolean = false) {
    //clear the search dropdown while changing the CL/WBS from the CL/WBS dropdown
    this.showingSearchResults = false;

    if (this.browseByWbsHierarchyId === wbsHierarchyId && !refresh) {
      return;
    }

    this.browseByWbsHierarchyId = wbsHierarchyId;

    this.browseByWbsHierarchy = this.wbsHierarchiesAndNone.find((wh) => wh.id === wbsHierarchyId);

    if (this.browseByWbsHierarchy && this.browseByWbsHierarchy.wbsTypes.length) {
      this.leafWbsHierarchyId = this.browseByWbsHierarchy.wbsTypes.last().id;
    }

    this.allWbsItems = [];
    this.wbsHierarchies.forEach((wh) =>
      wh.wbsTypes.forEach((wt) => wt.wbsItems.forEach((wi) => this.allWbsItems.push(wi)))
    );

    this.flatBrowserListWbsItems = [];

    if (this.isBrowseByWbsNone) {
      this.buildAssemblyRows(this.assemblies);
    } else if (this.browseByWbsHierarchy) {
      let results = this.wbsItemsBrowser.setWbsHierarchy(this.browseByWbsHierarchy);
      this.displayedWbsItems = [...results];
      this.flatBrowserListWbsItems = this.wbsItemsBrowser.flatWbsItems;
      if (this.selectedWbsItemId) {
        this.setSelectedWbsItemById(this.selectedWbsItemId);
      }
    }

    this.formatListLabels();
    this.initializeEmptyState();
  }

  onBrowserWbsItemClicked(selectedWbsItem: BrowserListWbsItem) {
    this.selectedWbsItemId = selectedWbsItem.id;
    this.setSelectedWbsItem(selectedWbsItem);
    // tell the cost library component what the user selected  (it will want to save the user change to settings)
    this.browserWbsItemClicked.emit(selectedWbsItem.id);
  }

  setSelectedWbsItem(selectedWbsItem: BrowserListWbsItem) {
    let matchedAssemblies: AssemblyDto[] = [];

    //console.log("====================== setSelectedWbsItem id1 " + selectedWbsItem.id);
    //console.log("====================== setSelectedWbsItem browse 2 " + (this.browseByWbsHierarchy ? this.browseByWbsHierarchy.id : " undefined!!!"));

    if (this.browseByWbsHierarchy && selectedWbsItem) {
      matchedAssemblies = this.wbsItemsBrowser.filterToWbsItem(
        this.assemblies,
        this.browseByWbsHierarchy,
        selectedWbsItem,
        (row: AssemblyDto, code: string) => row.workBreakDownIds[code]
      ) as AssemblyDto[];
    }

    this.showingSearchResults = false;
    this.selectedWbsItem = selectedWbsItem;

    this.buildAssemblyRows(matchedAssemblies);
    this.formatListLabels(selectedWbsItem);
    this.initializeEmptyState();
  }

  formatListLabels(wbsItem?: WbsItem) {
    let keyCount = '';
    let ofLength = this.assemblies ? this.assemblies.length : 0;
    if (this.assemblyRows.length === 0 && ofLength === 0) {
      keyCount = 'itemsOrAssembliesBrowser.assemblyCountLabel';
    } else if (this.assemblyRows.length === ofLength) {
      keyCount = 'itemsOrAssembliesBrowser.assemblyCountAllOfLabel';
    } else {
      keyCount = 'itemsOrAssembliesBrowser.assemblyCountOfLabel';
    }

    this.assemblyListCountLabel = this.translation.translate(keyCount, {
      count: this.assemblyRows.length,
      ofCount: ofLength,
    });

    this.assemblyListResultsLabel = '';
    this.wbsListResultsLabel = '';
    if (this.showingSearchResults) {
      this.assemblyListResultsLabel = this.searchResultsLabel;
      this.wbsListResultsLabel = this.searchResultsLabel;
    } else if (wbsItem) {
      this.assemblyListResultsLabel = wbsItem.title;
      this.wbsListResultsLabel = '';
    }
  }

  initializeEmptyState() {
    this.emptyStateData = new EmptyStateData();
    let key = '';
    let keyGuide = '';
    let icon = EmptyStateData.noIcon;

    if (this.isLoading) {
      key = 'loadingProgressText';
    } else if (this.assemblies.length == 0) {
      key = 'costLibrary.assembliesContainer.emptyStateNoRowsTitle';
      keyGuide = 'costLibrary.assembliesContainer.emptyStateNoRowsText';
      icon = 'empty-cl-item-asm.svg';
    } else if (this.assemblyRows.length == 0) {
      key = 'itemsOrAssembliesBrowser.noAssembliesSelected';
      keyGuide = 'itemsOrAssembliesBrowser.noAssembliesSelectedGuide';

      if (this.showingSearchResults) {
        key = 'itemsOrAssembliesBrowser.noAssembliesMatchSearch';
        keyGuide = 'itemsOrAssembliesBrowser.noAssembliesMatchSearchGuide';
        icon = 'no-search-results.svg';
      } else if (this.selectedWbsItem) {
        if (this.selectedWbsItem.isUnassigedWbsItem) {
          key = 'itemsOrAssembliesBrowser.wbsItemNoneNoAssemblies';
        } else {
          key = 'itemsOrAssembliesBrowser.wbsItemHasNoAttachedAssemblies';
        }

        keyGuide = 'itemsOrAssembliesBrowser.wbsItemHasNoAttachedAssembliesGuide';
        icon = 'left-panel.svg';
      }
    }

    this.emptyStateData.icon = icon;
    this.emptyStateData.title = key ? this.translation.translate(key) : '';
    this.emptyStateData.innerText = keyGuide ? this.translation.translate(keyGuide) : '';

    this.emptyStateDataForWbsItems = this.wbsItemsBrowser.initializeEmptyState(this.isLoading);
  }

  setSearchState(searchState: SearchState) {
    if (searchState) {
      this.setItemsSearchState(searchState);
      this.setWbsItemsSearchState(searchState);
      this.showingSearchResults = true;
      this.initializeEmptyState();
      this.formatListLabels();
    }
  }

  private setItemsSearchState(searchState: SearchState) {
    if (searchState) {
      if (searchState.searchInputText) {
        let matchedAssemblies: AssemblyDto[] = [];
        let searchText = searchState.searchInputText;
        const matchCase = searchState.matchCase;
        const matchWholeWord = searchState.matchWholeWord;

        if (!searchState.matchCase) {
          searchText = FieldUtils.toLocaleLowerCase(searchText);
        }

        this.assemblies.forEach((item) => {
          if (
            FieldUtils.findTextIn(item.description, searchText, matchCase, matchWholeWord) ||
            FieldUtils.findTextIn(item.partNumber, searchText, matchCase, matchWholeWord) ||
            FieldUtils.findTextIn(item.code, searchText, matchCase, matchWholeWord)
          ) {
            matchedAssemblies.push(item);
          }
        });

        this.buildAssemblyRows(matchedAssemblies);
      } else {
        this.buildAssemblyRows(this.assemblies);
      }
    }
  }

  private setWbsItemsSearchState(searchState: SearchState) {
    if (searchState) {
      if (searchState.searchInputText) {
        let results = this.wbsItemsBrowser.setSearchState(searchState);
        this.displayedWbsItems = [...results];
      } else {
        this.wbsItemsBrowser.clearSearchState();
        this.browseByWbsChanged(this.browseByWbsHierarchyId, true);
      }
    }
  }

  // Snackbar stuff
  public showSnackbar(messageId: string, actionType: SnackbarEntryActionType, messageType: SnackbarEntryMessageType) {
    this._snackbarService.show(AssembliesContainerComponent.constRouter, messageType, messageId, actionType);
  }

  // Assembly has members and/or variables
  checkForHasDetails(assemblyId) {
    const assembly = this.assemblies.find((assembly) => assembly.id === assemblyId);
    if (assembly) {
      if (assembly.members.length > 0 || assembly.variables.length > 0) {
        this.deleteAssemblyhasDetails = true;
      } else {
        this.deleteAssemblyhasDetails = false;
      }
    }
  }

  assemblyDeleteConfirmOk() {
    const assembly = this.assemblies.find((assembly) => assembly.id === this.idRemoving);
    if (assembly) {
      this.assembliesFacade.deleteAssembly(assembly.id);
    }
  }

  assemblyDeleteConfirmCancel() {
    this.idRemoving = undefined;
  }

  showAssemblyDeleteConfirmModal() {
    if (this.assemblyDeleteConfirmModal) {
      const data = new ConfirmModalData();
      data.width = '500px';

      data.title = this.translation.translate('costLibrary.modalPopup.deleteConfirmationTitle');
      data.paragraphs = [this.translation.translate('costLibrary.modalPopup.deleteConfirmationDescription')];

      const keywordToType = this.translation.translate('libraries.systemLevelTables.modalPopup.keywordToType');
      data.confirmText = keywordToType;
      data.inputLabel = this.translation.translate('libraries.systemLevelTables.modalPopup.deleteText', {
        keywordToType: keywordToType,
      });

      data.cancelText = this.translation.translate('cancel');
      data.okText = this.translation.translate('delete');

      data.validatorBlur = (logic): boolean => {
        logic.value = logic.value.trim();
        return true;
      };

      this.assemblyDeleteConfirmModal.init(data);
      this.assemblyDeleteConfirmModal.show();
    }
  }
}

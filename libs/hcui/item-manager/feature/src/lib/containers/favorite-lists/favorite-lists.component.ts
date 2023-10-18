import { Component, OnInit, EventEmitter, ViewChild, OnDestroy, ElementRef } from '@angular/core';
import { ActiveArea, AreaType } from '@hcworkspace/hcui/item-manager/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { DxPopupComponent } from 'devextreme-angular';
import { ItemManagerFacade } from '@hcworkspace/hcui/item-manager/data-access';
import { BehaviorSubject, combineLatest, Observable, of } from 'rxjs';
import { DiscriminatorIndustry, Region, ContentLanguage } from '@hcworkspace/data-models/estimate-models';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import {
  defaultCreateToolbarItem,
  defaultDeleteToolbarItem,
  defaultEditToolbarItem,
  defaultSecondaryButtonToolbarItem,
  MEPToolbarItem,
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import { StateService } from '../../application-services/state.service';
import { take, takeWhile } from 'rxjs/operators';
import { FavoriteViewModel } from '@hcworkspace/hcui/item-manager/model';
import { FavouritesGridConfig } from './configuration/favourites-grid.config';
import { Router } from '@angular/router';
import { ItemManagerChildComponent } from '../../models/item-manager-child-component';
import { DialogFnsType } from '@hcworkspace/shared/legacy/util';
import { custom } from 'devextreme/ui/dialog';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';

@Component({
  selector: 'mep-favorite-lists',
  templateUrl: './favorite-lists.component.html',
  styleUrls: ['./favorite-lists.component.scss'],
})
export class FavoriteListsComponent implements ItemManagerChildComponent, OnInit, OnDestroy {
  @ViewChild('ItemManagerModal') modal: DxPopupComponent;
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;
  @ViewChild('importFilePicker') importFilePicker: ElementRef<HTMLInputElement>;

  disableToolbarItem$: Observable<boolean>;
  companyIndustry = '';
  contentLanguages = [];
  modalHeight = 232;
  favouriteLists$: Observable<FavoriteViewModel[]>;
  favouriteListsLoaded$: Observable<boolean>;
  companyId = '';
  itemSelected: EventEmitter<any> = new EventEmitter();
  selectedFavoriteList: FavoriteViewModel;
  modalParameters: any;
  industryList = [];
  allIndustriesList = [];
  gridOptions: MEPGridOptions;
  isAlive = true;
  isDataLoaded = false;
  toolbarItems = [];
  companyRegion: Region;
  jsonFiles: FavoriteViewModel[];
  numberOfFiles = 0;
  filesLoadCompleted$ = new BehaviorSubject<FavoriteViewModel[]>([]);
  selectedRows = new BehaviorSubject<FavoriteViewModel[]>([]);
  menuItemDisabled$ = new BehaviorSubject(true);
  importFavouritesHidden$ = new BehaviorSubject(true);
  activeArea: ActiveArea;
  private selectedIndustries = [];

  constructor(
    private translocoService: TranslocoService,
    private itemManagerFacade: ItemManagerFacade,
    private favouritesGridConfig: FavouritesGridConfig,
    private dialogService: MepDialogService,
    private stateService: StateService,
    private router: Router
  ) {
    this.activeArea = { id: '', isItemList: false, type: AreaType.FavoriteLists };
    this.itemManagerFacade.loadFavoriteLists();
    this.favouriteLists$ = this.itemManagerFacade.favoriteLists$.pipe(takeWhile(() => this.isAlive));
    this.favouriteListsLoaded$ = this.itemManagerFacade.favoriteListsLoaded$.pipe(takeWhile(() => this.isAlive));

    this.favouriteListsLoaded$.subscribe((isLoaded) => {
      this.isDataLoaded = isLoaded;
    });

    this.stateService.customerId$.pipe(take(1)).subscribe((customerId: string) => {
      this.companyId = customerId;
    });

    this.populateNavItems();
    this.configureGridOptions();
    this.stateService.importFavourites$.pipe(takeWhile(() => this.isAlive)).subscribe((importFavourites) => {
      if (importFavourites) {
        this.importFavouritesHidden$.next(false);
      }
    });

    this.filesLoadCompleted$.subscribe((files) => {
      if (files?.length > 0) {
        this.itemManagerFacade.saveSeedData(files);
      } else {
        this.itemManagerFacade.setIsFavoriteDataLoaded(true);
      }
    });

    for (const industry in DiscriminatorIndustry) {
      const localised = this.translocoService.translate(`itemManagerFeature.region.${industry.toLowerCase()}`);
      this.allIndustriesList.push(<any>{ industry: industry, localisedIndustry: localised });
    }
  }

  dialogFns: DialogFnsType = { alert, custom };

  private configureGridOptions() {
    this.gridOptions = this.favouritesGridConfig.getGridOptions();
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.remoteOperations = true;
    this.gridOptions.paging.pageSize = 100;
    this.gridOptions.wordWrapEnabled = false;
    this.gridOptions.hoverStateEnabled = true;
    this.gridOptions.noDataInfoGraphic = {
      imageSrc: 'assets/estimation/images/sad-faces.svg',
      message: this.translocoService.translate('itemManagerFeature.favorites.noFavoritesMessage'),
    };

    this.gridOptions.onRowDblClick = this.onRowDblClick;
    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.toolbarOptions.elementAttr = { id: 'favoriteListsGridToolbar' };
    this.gridOptions.toolbarOptions.items = [
      {
        ...defaultDeleteToolbarItem,
        id: 'deleteFavoriteList',
        disableItem$: this.menuItemDisabled$,
        itemClicked: (action: MEPToolbarItem) => {
          this.deleteItem();
        },
      },
      {
        ...defaultEditToolbarItem,
        id: 'editFavoriteList',
        disableItem$: this.menuItemDisabled$,
        itemClicked: (action: MEPToolbarItem) => {
          this.editItem();
        },
      },
      {
        ...defaultSecondaryButtonToolbarItem,
        id: 'importListButton',
        disableItem$: of(false),
        text: this.translocoService.translate('toolbarTemplates.importList'),
        template: 'secondaryButtonAction',
        hideItem$: this.importFavouritesHidden$,
        itemClicked: (action: MEPToolbarItem) => {
          this.importFiles();
        },
      },
      {
        ...defaultCreateToolbarItem,
        id: 'createFavoriteList',
        disableItem$: of(false),
        text: this.translocoService.translate('itemManagerFeature.favorites.createList'),
        itemClicked: (action: MEPToolbarItem) => {
          this.addItem('favoriteList');
        },
      },
    ];

    this.gridOptions.onSelectionChanged = (event) => this.onSelectionChanged(event);
  }

  onSelectionChanged(e) {
    this.selectedRows.next(e.selectedRowsData || []);
  }

  ngOnInit() {
    this.contentLanguages = [
      {
        language: ContentLanguage.FRCH,
        localisedLanguage: this.translocoService.translate(
          'itemManagerFeature.favorites.languages.languageFrenchSwitzerland'
        ),
      },
      {
        language: ContentLanguage.DECH,
        localisedLanguage: this.translocoService.translate(
          'itemManagerFeature.favorites.languages.languageGermanSwitzerland'
        ),
      },
    ];

    this.stateService.companySettings$.pipe(take(1)).subscribe((companySettings) => {
      this.companyRegion = companySettings.region;
      this.companyIndustry = companySettings.industry;

      if (!companySettings.selectedIndustries || companySettings.selectedIndustries.length < 1) {
        this.selectedIndustries = [companySettings.industry];
      } else {
        this.selectedIndustries = companySettings.selectedIndustries;
      }

      this.setAvailableIndustries();
    });

    this.favouriteLists$.pipe(takeWhile(() => this.isAlive)).subscribe((list) => {
      // Set translated values for display in grid but do not modify original objects
      const i18nList = list
        ?.filter((item) => {
          if (item.isSeedData) {
            return item.region == this.companyRegion;
          }
          return true;
        })
        .map((item) => {
          const i18nIndustry = this.translocoService.translate(
            `itemManagerFeature.region.${item?.industry?.toLowerCase()}`
          );
          return { ...item, industry: i18nIndustry };
        });

      this.gridOptions.dataSource = i18nList;
      this.isDataLoaded = true;
    });
  }

  private setAvailableIndustries() {
    this.stateService.hvacFeatureEnabled$.pipe(take(1)).subscribe((hvacFeatureEnabled) => {
      this.industryList = [];
      Object.values(DiscriminatorIndustry).forEach((industry) => {
        if (this.selectedIndustries.includes(industry) && !(industry == DiscriminatorIndustry.HVAC && !hvacFeatureEnabled)) {
          const localised = this.translocoService.translate(`itemManagerFeature.region.${industry.toLowerCase()}`);
          this.industryList.push(<any>{ industry: industry, localisedIndustry: localised });
        }
      });
    });
  }

  private storeSelectedIndustry() {
    localStorage.setItem('lastFavIndustrySelected', this.modalParameters.industry.value.industry);
  }

  private loadPreviousIndustry() {
    const previousIndustry = localStorage.getItem('lastFavIndustrySelected');
    if (previousIndustry && this.industryList.findIndex((il) => il.industry === previousIndustry) >= 0) {
      this.companyIndustry = previousIndustry;
    } else {
      this.companyIndustry = this.industryList.length === 0 ? '' : this.industryList[0].industry;
    }
  }

  onRowDblClick = (e) => {
    //Make sure the existing selected favourite is cleared to stop the current selected favourite from being read by mistake.
    this.itemManagerFacade.clearSelectedFavorite();
    this.router.navigateByUrl(`/mycontent/favorites/${e.data.id}`);
  };

  submitButtonIsEnabled(input: string) {
    if (!input) {
      return false;
    }
    return input.trim().length > 0;
  }

  addItem(itemType) {
    this.modalParameters = null;
    this.modalHeight = 232;
    this.loadPreviousIndustry();

    this.modalParameters = {
      action: 'create',
      type: itemType,
      title: this.translocoService.translate('itemManagerFeature.favorites.createList'),
      name: {
        label: this.translocoService.translate('name'),
        placeholder: this.translocoService.translate('itemManagerFeature.itemManager.namePlaceholder'),
        value: '',
      },
      industry: {
        label: this.translocoService.translate('itemManagerFeature.itemManager.industry'),
        value: {
          industry: this.companyIndustry,
          localisedIndustry: this.translocoService.translate(
            'itemManagerFeature.region.' + this.companyIndustry.toLowerCase()
          ),
        },
      },
      language: this.setupContentLanguageSelection(null),
      cancel: this.translocoService.translate('cancel'),
      submit: this.translocoService.translate('create'),
      submitButtonIsEnabled: this.submitButtonIsEnabled,
      primaryCallback: this.modalCallback.bind(this),
      secondaryCallback: this.modalHide.bind(this),
      sender: this,
      list$: this.favouriteLists$,
      duplicateNameErrorMessage: this.translocoService.translate('itemManagerFeature.favorites.duplicateNameMessage'),
    };
  }

  editItem() {
    this.modalParameters = null;
    this.modalHeight = 232;

    // Map the currently selected favorite industry (localized) back to the original industry
    const industryLookup = this.allIndustriesList.find(
      (i) => i.localisedIndustry === this.selectedFavoriteList.industry
    );

    this.modalParameters = {
      action: 'edit',
      type: '',
      title: this.translocoService.translate('itemManagerFeature.favorites.editList'),
      name: {
        label: this.translocoService.translate('name'),
        placeholder: this.translocoService.translate('itemManagerFeature.itemManager.namePlaceholder'),
        value: this.selectedFavoriteList.name,
      },
      industry: {
        label: this.translocoService.translate('itemManagerFeature.itemManager.industry'),
        value: {
          localisedIndustry: this.selectedFavoriteList.industry, // localized when the grid datasource was set
          industry: industryLookup.industry,
        },
      },
      language: this.setupContentLanguageSelection(this.selectedFavoriteList),
      cancel: this.translocoService.translate('cancel'),
      submit: this.translocoService.translate('save'),
      submitButtonIsEnabled: this.submitButtonIsEnabled,
      primaryCallback: this.modalCallback.bind(this),
      secondaryCallback: this.modalHide.bind(this),
      sender: this,
      list$: this.favouriteLists$,
      duplicateNameErrorMessage: this.translocoService.translate('itemManagerFeature.favorites.duplicateNameMessage'),
    };
  }

  setupContentLanguageSelection(selectedFavorite: FavoriteViewModel) {
    if (this.companyRegion !== 'CH') {
      return null;
    }

    this.modalHeight = 302;
    const language = !!selectedFavorite?.language
      ? selectedFavorite.language.toString().substring(0, 2)
      : this.translocoService.getActiveLang().substring(0, 2);

    // HON-10525: Select german as default, whether it is german or not french
    let preselected = this.contentLanguages[1];
    if (language === 'fr') {
      preselected = this.contentLanguages[0];
    }

    return {
      label: this.translocoService.translate('itemManagerFeature.itemManager.contentLanguage'),
      value: !!preselected ? { ...preselected } : undefined,
    };
  }

  deleteItem() {
    if (this.selectedFavoriteList) {
      const deleteDialog = this.dialogService.deleteConfirmation();

      deleteDialog.afterClosed$.subscribe((dialogResult) => {
        if (dialogResult) {
          this.itemManagerFacade.deleteFavoriteList(this.selectedFavoriteList.id);
          this.clearSelectedItem(true);
        }
      });
    }
  }

  modalCallback(data) {
    let favorite: FavoriteViewModel;
    if (data.action === 'edit') {
      favorite = this.editFavorite(data);
    } else {
      favorite = this.createFavorite(data);
      this.storeSelectedIndustry();
    }
    this.itemManagerFacade.addFavoriteList(favorite);
    this.modal.instance.hide();
    // new item should be selected but isn't, clearSelectedItem() here to disable the toolbar until we fix HON-10389

    this.clearSelectedItem(true);
  }

  modalHide(data) {
    this.modal.instance.hide();
  }

  onModalHidden(event) {
    this.modalParameters.input = null;
  }

  populateNavItems() {
    let crumbs = [];
    this.itemManagerFacade.setHeader('');
    crumbs.push({
      name: this.translocoService.translate('itemManagerFeature.favorites.favoriteLists'),
      path: '/mycontent/favorites',
    });
    this.itemManagerFacade.setBreadcrumbs(crumbs);
  }

  get favoriteListsTitle() {
    // Using the provided service over the transloco structural directive as the directive appears to be interfering with access to the view child.
    // The TestBed cannot find the list element when the directive is used. Possibly related to: https://github.com/ngneat/transloco/issues/92
    return this.translocoService.translate('itemManagerFeature.favorites.favoriteLists');
  }

  editFavorite(data): FavoriteViewModel {
    return {
      ...this.selectedFavoriteList,
      name: data.name.value,
      industry: data.industry.value.industry,
      language: data.language?.value?.language || null,
    };
  }

  createFavorite(data): FavoriteViewModel {
    const favorite = new FavoriteViewModel();
    favorite.name = data.name.value;
    favorite.industry = data.industry.value.industry;
    favorite.companyId = this.companyId;
    favorite.region = this.companyRegion;
    favorite.isSeedData = false;
    favorite.language = data.language?.value?.language || null;
    return favorite;
  }

  importFiles() {
    this.importFilePicker.nativeElement.click();
  }

  onFilesSelected(event) {
    this.jsonFiles = new Array();
    this.numberOfFiles = event?.target?.files?.length;
    this.itemManagerFacade.setIsFavoriteDataLoaded(false);

    for (let i = 0; i < event?.target?.files?.length; i++) {
      const file: File = event.target.files[i];

      if (file) {
        const fileReader = new FileReader();
        fileReader.onload = (e) => {
          const favoriteViewModel = this.validateSeedDataJson(e.target.result);

          if (favoriteViewModel) {
            this.jsonFiles.push(favoriteViewModel);
          } else {
            this.numberOfFiles--;
          }

          if (this.jsonFiles.length >= this.numberOfFiles) {
            this.filesLoadCompleted$.next(this.jsonFiles);
          }
        };

        fileReader.onabort = (e) => this.numberOfFiles--;
        fileReader.onerror = (e) => this.numberOfFiles--;

        fileReader.readAsText(file);
      }
    }
    //reset the file picker before choosing another file
    this.importFilePicker.nativeElement.value = null;
  }

  //validates the Json data and returns as FavoriteViewModel
  validateSeedDataJson(seedDataAsString: any): FavoriteViewModel {
    try {
      const favourite = JSON.parse(seedDataAsString);

      //if the json parses, favourite will never be null
      if (!favourite.name && !favourite.Name) throw 'Seed data must have a name';

      //allow for the json to have the properties in upper or lowercase
      const seedDataName = favourite.name || favourite.Name;

      if (!favourite._id?.$oid)
        throw `Seed data (${seedDataName}):  doesnt contain a unique id to identify it by, $oid cant be empty`;
      if (!favourite.industry && !favourite.Industry) throw `Seed data (${seedDataName}):  Industry cannot be null`;

      let errorsFound = false;

      const items = favourite.Items || favourite.items;
      items?.forEach((item) => {
        const itemDescription = item.Description || item.description;
        if (!item.Source && !item.source) {
          console.error(`Seed data item (${itemDescription}):  Source cannot be null`);
          errorsFound = true;
        }
      });

      const favoriteViewModel = favourite as FavoriteViewModel;

      favoriteViewModel.seedId = favourite._id.$oid;
      favoriteViewModel.isSeedData = true;

      return errorsFound === false ? favoriteViewModel : null;
    } catch (error) {
      console.error(error);
      return null;
    }
  }

  onFavouriteListSelected(favoriteList: FavoriteViewModel[]) {
    if (favoriteList?.length > 0) {
      this.itemManagerFacade.setSelectedItem(favoriteList[0].id);
      this.selectedFavoriteList = favoriteList[0];
      this.menuItemDisabled$.next(this.selectedFavoriteList.isSeedData ?? false);
    } else {
      this.clearSelectedItem(true);
    }
  }

  clearSelectedItem(internalCall = false): void {
    // ItemManager component calls clearSelectedItem from a hostlistener (click add button, etc),
    // check for this to avoid duplicate calls to setSelectedItem()
    if (internalCall) {
      this.itemManagerFacade.setSelectedItem(undefined);
    }

    this.mepGrid?.dxGrid?.instance?.deselectAll();
    this.selectedFavoriteList = null;
    this.menuItemDisabled$.next(true);
  }

  ngOnDestroy(): void {
    this.isAlive = false;
  }
}

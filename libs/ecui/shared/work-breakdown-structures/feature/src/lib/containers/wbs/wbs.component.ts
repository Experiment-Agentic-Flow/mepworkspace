import { Component, OnInit, ViewChild, OnDestroy, Input, Output, EventEmitter, AfterViewChecked, Injectable } from '@angular/core';
import {
  Wbs as WbsVM,
  EditingWbsRow,
  WbsSettingsVM,
  WbsTypeClients,
  WbsItemsFacade,
  WbsType,
  WbsDto,
  WbsTypeDto,
  WbsTypeService
} from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { Subject } from 'rxjs';
import { takeUntil, filter } from 'rxjs/operators';
import { TranslocoService } from '@ngneat/transloco';
import { ActivatedRoute, Router } from '@angular/router';
import { WbsSettingsComponent } from '../../components/wbs-settings/wbs-settings.component';
import { SystemwbsesFacade } from '@hcworkspace/ecui/shared/cost-library/data-access';
import {
  BreadcrumbItem,
  SidePanelComponent,
  SnackbarService,
  SnackbarEntryMessageType,
  SnackbarEntryActionType,
  ImportOptions,
  ImportPopupComponent,
  BsComponentModalComponent,
  TitleBarService,
  TitleBarMode
} from '@hcworkspace/ecui/ui-common';
import { ChangeType, FieldPath, FieldUtils, FileHelper, FocusHelper, TranslationLanguageChanged } from '@hcworkspace/ecui/utils-common';
import { EstimateDataAccess } from "@hcworkspace/ecui/shared/estimates/feature";
import { KeyboardEventKey } from "@hcworkspace/ecui/ui-common";
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { KeyQuantityType, KeyQuantityTypeDto, KeyQuantityTypeService } from "@hcworkspace/ecui/shared/keyquantitytypes/data-access";
import { UnitRepository, UnitWithCode } from "@hcworkspace/ecui/shared/units/data-access";
import { WbsItemRowComponent } from "../../components/wbs-item-row/wbs-item-row.component";

@Component({
  selector: 'twineworkspace-wbs',
  templateUrl: './wbs.component.html',
  styleUrls: ['./wbs.component.scss']
})
export class WbsComponent implements OnInit, OnDestroy, AfterViewChecked {
  accept = FileHelper.acceptCtsvExts; // Alias
  readonly breadcrumbItems: BreadcrumbItem[] = [];
  wbsTypes: WbsType[];
  wbsHierarchy: WbsType;
  wbsRows: EditingWbsRow[];
  allWbsRows: EditingWbsRow[] = [];
  isSidePanel: false;
  wbsSettings = new WbsSettingsVM();
  busy = false;
  public wbsItemsLoading = false;
  public keyQuantityTypesLoading = false;
  public unitsLoading = false;

  private unsubscribe = new Subject<void>();
  title: string = 'Wbs System-Level Table';
  keyQuantityTypes: KeyQuantityType[] = [];
  units: UnitWithCode[] = [];
  showKeyQuantityTypes: boolean = true;
  showUnits: boolean = true;
  featureKeyQtyTypes = false;
  featureWbsQtyAndUnit = false;
  focusHelper: FocusHelper;
  addRowButtonTooltip: string;
  addLevel1RowButtonTooltip: string;
  addWbsItemRowButtonTooltip: string;
  showTitleInTitleBar = true;
  private translationLanguageChanged: TranslationLanguageChanged;

  @Output() close = new EventEmitter<WbsType[]>();

  @ViewChild('settingsPanel') settingsPanel: SidePanelComponent;
  @ViewChild('wbsSettingsPanel') wbsSettingsPanel: WbsSettingsComponent;

  wbsImportOptions = new ImportOptions();
  @ViewChild('wbsImportModal') wbsImportModal: BsComponentModalComponent;
  @ViewChild('wbsImportPopup') wbsImportPopup: ImportPopupComponent;

  private _wbsTypeId: string;
  @Input()
  set wbsTypeId(id: string) {
    this._wbsTypeId = id;
    this.initWbsItems();
  }
  get wbsTypeId() : string {
    return this._wbsTypeId;
  }
  @Input() wbsCreateCaller: string;
  @Input() estimateDataAccess: EstimateDataAccess;

  constructor(
    private systemWbsesFacade: SystemwbsesFacade,
    private wbsTypeService: WbsTypeService,
    private keyQuantityTypeService: KeyQuantityTypeService,
    private titleBarService: TitleBarService,
    private unitRepository: UnitRepository,
    private translation: TranslocoService,
    private readonly _snackbarService: SnackbarService,
    private route: ActivatedRoute,
    private router: Router,
    private licenseFacade: LicenseFacade,
    private wbsItemsFacade: WbsItemsFacade
  ) {
    this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());
    this.loadTranslations();
    this.setupTitleBarItem();
    this.focusHelper = new FocusHelper();
  }


  loadTranslations() {
    this.addWbsItemRowButtonTooltip = this.translation.translate("wbs.addWbsItemButtonToolTip");
    this.addLevel1RowButtonTooltip = this.translation.translate("wbs.addLevel1WbsItemButtonToolTip");
    this.wbsImportOptions = new ImportOptions();
    this.wbsImportOptions.title = this.translation.translate("wbs.import.importWBS");
    this.wbsImportOptions.mapToListLabel = this.translation.translate("wbs.import.columnsFromYourData");
    this.wbsImportOptions.mappedLabel = this.translation.translate("wbs.import.importFieldLabels");
    this.wbsImportOptions.availableListLabel = this.translation.translate("wbs.import.fieldLabelOptions");
  }

  setupTitleBarItem() {
    if (this.showTitleInTitleBar) {
      const title = this.translation.translate("wbs.title");
      this.titleBarService.titleBarMode = TitleBarMode.Name;
      this.titleBarService.setTitleBarItem({name: title, id: ""});
    }
  }

  languageChanged() {
    this.loadTranslations();
    this.setupTitleBarItem();
    if (this.wbsHierarchy)
      this.setBreadcrumbs(this.wbsHierarchy.name);
  }

  get nameCssColClass(): string {
    if (this.showUnits && this.showKeyQuantityTypes)
      return "col-4";

    if (this.showUnits && ! this.showKeyQuantityTypes)
      return "col-6";

    if ( ! this.showUnits && this.showKeyQuantityTypes)
      return "col-5";

    return "col-7";
  }

  loadFeatureFlags() {
    if (this.licenseFacade) {
      this.licenseFacade.flagsLoaded$.pipe(takeUntil(this.unsubscribe)).subscribe(flagLoaded => {
        this.licenseFacade.featureFlagData$.pipe(takeUntil(this.unsubscribe)).subscribe(data => {
          if (flagLoaded && data != undefined) {
            this.featureKeyQtyTypes = data.Twine_KeyQuantities;
            this.featureWbsQtyAndUnit = data.Twine_WBSQuantities;

            this.showUnits = this.featureWbsQtyAndUnit;
            this.showKeyQuantityTypes = this.featureKeyQtyTypes && this.keyQuantityTypes.length > 0
          }
        });
      });
    }
  }




  loadKeyQuantityTypes() {
    if (this.keyQuantityTypeService) {
      this.keyQuantityTypesLoading = true;
      this.keyQuantityTypeService.getAllKeyQuantityTypes().subscribe((result: KeyQuantityTypeDto[]) => {
        this.loadedKeyQuantityTypes(result);
        this.keyQuantityTypesLoading = false;
      },
      error => {
        console.log("getAllKeyQuantityTypes error: " + JSON.stringify(error));
        this.keyQuantityTypesLoading = false;
      });
    }
  }

  loadedKeyQuantityTypes(result: KeyQuantityTypeDto[]) {
    if (result && result.length)
      this.keyQuantityTypes = result.filter(dto => ! dto.isDeleted).map(dto => KeyQuantityType.fromDto(dto));

    //this.keyQuantityTypesAreLoaded = true;
    this.showKeyQuantityTypes = this.featureKeyQtyTypes && this.keyQuantityTypes.length > 0
  }

  private initWbsItems() {
    this.wbsItemsLoading = true;

    EditingWbsRow.errorId = '';
    this.busy = true;

    //this.systemWbsesFacade.selectWbsTypes(this.wbsId);
    this.wbsTypeService.getWbsTypesByRootWorkBreakDownTypeId(this.wbsTypeId).subscribe(result => {
      this.selectWbsTypes(result);
    });
  }

  ngOnInit() {
    this.systemWbsesFacade.itemsImported$.pipe(takeUntil(this.unsubscribe)).subscribe(data => {
      if (data !== undefined && data !== undefined) {
        this.busy = false;
        this.systemWbsesFacade.clearImportedItems();

        // Reload after successful import
        if (data === true) {
          this.busy = true;
          //this.systemWbsesFacade.selectWbsTypes(this.wbsId);
          this.wbsTypeService.getWbsTypesByRootWorkBreakDownTypeId(this.wbsTypeId).subscribe(result => {
            this.selectWbsTypes(result);
          });
        }
      }
    });

    /*
    this.unitRepository.getUnits().subscribe(units => this.units = units);  
    */

    this.unitsLoading = true;
    this.unitRepository.getUnits().subscribe(units => {
      this.units = units;
      this.unitsLoading = false;
    },
    error => {
      this.unitsLoading = false;
    });

    this.loadFeatureFlags();
    this.loadKeyQuantityTypes();

    EditingWbsRow.errorId = '';
    if (this.wbsTypeId) {
      this.initWbsItems();
    }
    else {
      this.route.params.pipe(takeUntil(this.unsubscribe)).subscribe(params => {
        this.wbsTypeId = params['wbsId'];

        if (this.wbsTypeId) {
          this.initWbsItems();
        }
      });
    }

    this.systemWbsesFacade.getUpdated$.pipe(takeUntil(this.unsubscribe)).subscribe(updatedWbsType => {
      if (this.wbsHierarchy && updatedWbsType) {
        if (this.wbsHierarchy.id === updatedWbsType.id) {
          this.setBreadcrumbs(updatedWbsType.name);
        }
      }
    });

    this.wbsItemsFacade.deletedWbsItem$.pipe(takeUntil(this.unsubscribe)).subscribe(id => {
      if (id) {
        this.showSnackbar(this.translation.translate('wbs.itemsContainer.deleteSuccess'));
      }

      this.wbsItemsFacade.clearWbsItemsState();
    });

    this.systemWbsesFacade.error$.subscribe(error => {
      if (error) {
        this.busy = false;
      }
    });
  }

  ngOnDestroy() {
    this.unsubscribe.next();
    this.unsubscribe.complete();
    this.translationLanguageChanged.destroy();
    this._snackbarService.clearEntry();
    this.titleBarService.clear();
  }

  ngAfterViewChecked() {
    this.focusHelper.setFocus();
  }

  selectWbsTypes(selectedWbsTypes: WbsTypeDto[]) {
    //this.systemWbsesFacade.getSelectedWbsTypes$.pipe(takeUntil(this.unsubscribe)).subscribe(selectedWbsTypes => {
      EditingWbsRow.errorId = '';
      if (selectedWbsTypes && selectedWbsTypes.length > 0) {
        const multiLevel = selectedWbsTypes.length > 2;
        const tooltip = (multiLevel ? this.addLevel1RowButtonTooltip : this.addWbsItemRowButtonTooltip);
        const topLevelName = selectedWbsTypes[1].name;
        this.addRowButtonTooltip = tooltip.replace("[[levelName]]", topLevelName);
        //this.wbsLoaded = true;
        this.busy = false;

        const selectedWbsTypeDtos = selectedWbsTypes.filter(dto => ! WbsTypeDto.isHierarchyWbsType(dto));
        this.wbsTypes = selectedWbsTypeDtos.map(dto => WbsType.fromDto(dto));

        const wbsHierarchyDto = selectedWbsTypes.find(dto => WbsTypeDto.isHierarchyWbsType(dto));
        this.wbsHierarchy = WbsType.fromDto(wbsHierarchyDto);
        if (this.wbsHierarchy.wbsTypeClient === WbsTypeClients.system) {
          // Fix inconsistent isOnline
          this.wbsTypes.forEach(wt => wt.isOnline = this.wbsHierarchy.isOnline)
        }
        this.setBreadcrumbs(this.wbsHierarchy.name);

        const wbses: WbsDto[] = [];
        selectedWbsTypeDtos
          .filter(t => t.wbses != undefined && t.wbses.length > 0)
          .forEach(t => {
            wbses.push(...t.wbses);
          });

        this.wbsRows = this.formWbses(wbses.map(dto => WbsVM.fromDto(dto, this.wbsTypes)));
        this.wbsItemsLoading = false;

        this.wbsImportOptions.availableFieldDisplayNames = [];
        this.wbsImportOptions.availableFieldNames = [];
        this.wbsImportOptions.mappedFieldNames = [];
        const hierName = this.wbsHierarchy.name;
        for (let ix = 0; ix < this.wbsTypes.length; ix++) {
          const wt = this.wbsTypes[ix];
          const codeFieldDisplayName = this.translation.translate("wbs.importFieldDisplayNames.code", { hierarchyAndLevelName: hierName + " " + wt.name});
          const nameFieldDisplayName = this.translation.translate("wbs.importFieldDisplayNames.name", { hierarchyAndLevelName: hierName + " " + wt.name});

          this.wbsImportOptions.availableFieldDisplayNames.push(codeFieldDisplayName);
          this.wbsImportOptions.availableFieldDisplayNames.push(nameFieldDisplayName);
          this.wbsImportOptions.availableFieldNames.push(wt.code + "." + FieldPath.nameof<EditingWbsRow>("code"));
          this.wbsImportOptions.availableFieldNames.push(wt.code + "." + FieldPath.nameof<EditingWbsRow>("name"));
          this.wbsImportOptions.mappedFieldNames.push(codeFieldDisplayName);
          this.wbsImportOptions.mappedFieldNames.push(nameFieldDisplayName);
        }

        // there is a better way to do this, see clickTitle
        // if (this.wbsHierarchy.wbsTypeClient === WbsTypeClients.estimate && wbsHierarchyDto.clientId) {
        //   this.estimatesService
        //     .getById(wbsHierarchyDto.clientId)
        //     .pipe(takeUntil(this.unsubscribe))
        //     .subscribe(estimateData => {
        //       this.estimateInfo = estimateData;
        //       this.setBreadcrumbs(this.wbsHierarchy.name);
        //     });
        // }
      }
  }

  get loadingData(): boolean {
    return this.wbsItemsLoading || this.unitsLoading || this.keyQuantityTypesLoading; 
  }

  get hasWbsError(): boolean {
    const errorRow = this.allWbsRows.firstOrDefault((row) => row.wbsHasError);
    if (errorRow) { return true; }
    return EditingWbsRow.errorId !== '' && EditingWbsRow.errorId !== 'new';
  }

  wbsContainerStyleHeight(): string {
    if (!this.wbsHierarchy.clientId)
      return "calc(100vh - 290px)"; //for full screen system wbs

    return "calc(100vh - 418px)"; //for estimate wbs side panel
  }

  addLevel() {
    if (!this.hasWbsError) {
      this.wbsRows.forEach(w => {
        w.isExpanded = false;
      });

      const wbs = new WbsVM();
      wbs.id = FieldUtils.createGuidString();
      wbs.workBreakDownTypeId = this.wbsTypes[0].id;
      wbs.parentWorkBreakDownId = null;
      wbs.wbsType = this.wbsTypes[0];

      const wbsRow = EditingWbsRow.fromWbsVM(wbs);
      wbsRow.isNewWbsRow = true;
      wbsRow.levelNumber = 1;
      wbsRow.isRowSelected = true;
      this.wbsRows.push(wbsRow);
      this.allWbsRows.push(wbsRow);
      EditingWbsRow.errorId = 'new';
      this.focusHelper.requestFocusOnId(WbsItemRowComponent.generateCodeElementId(wbsRow));
    }
  }

  get importText() {
    return this.translation.translate('importButton');
  }

  get wbsImportModalStyle(): { [key: string]: string } {
    let width = 990;
    let height = 820;
    return {
      width: width + 'px',
      left: 'calc(50% - ' + width / 2 + 'px)',
      height: height + 'px',
      top: 'calc(50% - ' + height / 2 + 'px)',
    };
  }

  onKeyUpWbsImport(event: KeyboardEvent) {
    switch (event.key) {
      case KeyboardEventKey.Enter:
        const ops = this.wbsImportOptions = this.wbsImportPopup.importOptions;
        this.importWbs(ops);
        this.wbsImportModal.hide();
        break;
      case KeyboardEventKey.Escape:
        this.wbsImportModal.hide();
        break;
    }
  }

  showWbsImportModal() {
    this.wbsImportModal.show();
  }

  closeWbsImportModal(options: ImportOptions) {
    if (options) {
      this.wbsImportOptions = options;
      this.importWbs(options);
    }
    this.wbsImportModal.hide();
  }

  importWbs(options: ImportOptions) {
    if (!options || ! options.file)
      return;

    const mappedFieldNames = [];
    for (let ix = 0; ix < options.mappedFieldNames.length; ix++) {
      const mf = options.mappedFieldNames[ix];
      let ixdisplay = -1;
      if (mf) {
        ixdisplay = options.availableFieldDisplayNames.findIndex(fdn => fdn === mf);
      }

      if (ixdisplay >= 0) {
        mappedFieldNames.push(options.availableFieldNames[ixdisplay]);
      } else {
        mappedFieldNames.push(""); // to maintain column order - this means don't import this column
      }
    };

    const formData: FormData = new FormData();
    formData.append('file', options.file, options.file.name);
    formData.append('columns', mappedFieldNames.join('\t')); //tab separated list of field names. An empty column means don't import that column.
    formData.append('hasHeaders', options.hasColumnHeadings.toString());

    this.busy = true;
    this.systemWbsesFacade.importItems(this.wbsTypeId, formData);
    this.systemWbsesFacade.itemsImported$.pipe(takeUntil(this.unsubscribe)).subscribe(data => {
        // Clearing error to enable add level button
        if (data === true) {
          EditingWbsRow.errorId = '';
          this.showSnackbar(this.translation.translate('wbs.itemsContainer.wbsImported'));
        }
        else if (data === false){
          this.showSnackbar(this.translation.translate('wbs.itemsContainer.noWbsImported'), SnackbarEntryMessageType.Error);
        }
    });
  }

  waitingForService() {
    return this.allWbsRows.any(wr => wr.isCreateSaving || wr.isUpdateSaving);
  }

  // This component is displayed on top of EC for estimate WBS and system alternate
  breadcrumbClicked() {
    if ( ! this.waitingForService()) {
      this.exitPanel();
    } else {
      // wait up to 10 seconds, checking every half second
      let maxWaitLoops = 20;
      const millisecondDelay = 500;

      const intervalId = window.setInterval(() => {
        --maxWaitLoops;
        if (maxWaitLoops <= 0 || ! this.waitingForService()) {
          window.clearInterval(intervalId);
          this.exitPanel();
        }
      }, millisecondDelay);
    }
  }

  exitPanel() {
    if (this.wbsHierarchy.wbsTypeClient === WbsTypeClients.estimate || this.wbsCreateCaller === 'alternate') {
      //should update wbs name, in case it is updated in wbs settings panel. So emit wbs hierarchy also
      this.close.emit([this.wbsHierarchy,...this.wbsTypes]);
    } else {
      this.router.navigate(['/libraries/wbsType']);
    }
  }

  setBreadcrumbs(libName: string) {
    let clickTitle = this.estimateDataAccess?.estimate?.name ?? this.translation.translate('wbs.breadcrumbTitle');

    this.breadcrumbItems.clear();

    if (this.wbsHierarchy.wbsTypeClient === WbsTypeClients.estimate) {
      this.title = this.translation.translate('wbs.title-est');
      this.breadcrumbItems.push(
        BreadcrumbItem.createClickItem(clickTitle, '')
      );
      this.breadcrumbItems.push(
        BreadcrumbItem.createLabelItem(libName)
      );
    } else {
      this.title = this.translation.translate('wbs.title');
      this.breadcrumbItems.push(
        BreadcrumbItem.createClickItem(clickTitle, '')
      );
      this.breadcrumbItems.push(
        BreadcrumbItem.createLabelItem(libName)
      );
    }
  }

  formWbses(wbses: WbsVM[]): EditingWbsRow[] {
    const result: EditingWbsRow[] = [];

    wbses
      .filter(wbs => wbs.parentWorkBreakDownId == undefined)
      .sort(FieldUtils.compareCodeAndName)
      .forEach(wbs => {
        if ( ! wbs.isUnassigedWbsItem) {
          const wbsVM = new WbsVM();
          wbsVM.loadFromDto(wbs);
          wbsVM.wbsType = this.wbsTypes[0];

          const wbsRow = EditingWbsRow.fromWbsVM(wbsVM);
          wbsRow.levelNumber = 1;
          result.push(wbsRow);
          this.allWbsRows.push(wbsRow);

          this.formWbes(wbses, wbsRow);
        }
      });

    return result;
  }

  formWbes(wbses: WbsVM[], parentWbs: EditingWbsRow) {
    wbses
      .filter(wbs => wbs.parentWorkBreakDownId === parentWbs.wbs.id)
      .sort(FieldUtils.compareCodeAndName)
      .forEach(wbs => {
        if ( ! wbs.isUnassigedWbsItem) {
          const wbsVM = new WbsVM();
          wbsVM.loadFromDto(wbs);
          wbsVM.parent = parentWbs.wbs;
          wbsVM.wbsType = this.wbsTypes[parentWbs.levelNumber];

          const wbsRow = EditingWbsRow.fromWbsVM(wbsVM);
          wbsRow.levelNumber = parentWbs.levelNumber + 1;
          wbsRow.editingWbsRowParent = parentWbs;
          parentWbs.children.push(wbsRow);
          this.allWbsRows.push(wbsRow);

          this.formWbes(wbses, wbsRow);
        }
      });
  }

  showSettings: boolean = false;

  openSettings() {
    if (this.settingsPanel) {
      this.showSettings = true;

      let lastModifiedDetails = [];
      lastModifiedDetails = [this.wbsHierarchy, ...this.wbsTypes].map(h => {
        return {
          lastModified: h.lastModified,
          lastModifiedBy: h.lastModifiedBy
        };
      });
      lastModifiedDetails.push(
        ...this.allWbsRows
          .filter(wbs => wbs.wbs.lastModified && wbs.wbs.lastModifiedBy)
          .map(h => {
            return {
              lastModified: h.wbs.lastModified,
              lastModifiedBy: h.wbs.lastModifiedBy
            };
          })
      );
      const item = lastModifiedDetails.max((item1, item2) => {
        if (item1.lastModified > item2.lastModified) {
          return 1;
        } else if (item1.lastModified < item2.lastModified) {
          return -1;
        }
        return 0;
      });
      this.wbsSettings.wbsHierarchy = this.wbsHierarchy;
      this.wbsSettings.wbsTypes = this.wbsTypes;
      this.wbsSettings.lastModified = item.lastModified;
      this.wbsSettings.lastModifiedBy = item.lastModifiedBy;
      this.wbsSettingsPanel.loadWbsSettingsData(this.wbsSettings, true);
      this.settingsPanel.show();
    }
  }

  onCloseSettings() {
    this.showSettings = false;
    const wbs = this.allWbsRows.find(w => w.wbsHasError);

    if (wbs) {
      wbs.setFocusOnErrorElement();
    }
  }

  // Snackbar stuff
  public showSnackbar(
    messageId: string,
    messageType = SnackbarEntryMessageType.Success,
    actionType = SnackbarEntryActionType.None
  ) {
    this._snackbarService.show('WBS Items', messageType, messageId, actionType);
  }
}


@Injectable({ providedIn: "root" })
export class WbsItemNotifier {
  itemsUpdated = new EventEmitter<{changeType: ChangeType, wbsTypeId: string, wbsItemId: string, fieldName?: string, oldValue?: any, newValue?: any}>();
}

@Injectable({ providedIn: "root" })
export class WbsTypeNotifier {
  itemsUpdated = new EventEmitter<{changeType: ChangeType, wbsTypeId: string, fieldName?: string, oldValue?: any, newValue?: any}>();
}

@Injectable({ providedIn: "root" })
export class WbsHierarchyNotifier {
  itemsUpdated = new EventEmitter<{changeType: ChangeType, wbsHierarchyId: string, fieldName?: string, oldValue?: any, newValue?: any}>();
}

import { Component, OnInit, EventEmitter, Input, Output, ViewChild, ElementRef, OnDestroy } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { Guid } from 'guid-typescript';
import { Subject, combineLatest, Observable } from 'rxjs';
import { takeUntil, take } from 'rxjs/operators';
import * as cloneDeep from 'lodash/cloneDeep';

import { ApplicationSettingsFacade } from '@hcworkspace/ecui/application-settings';
import {
  SystemwbsesFacade,
  CostLibrariesFacade,
  AssembliesFacade,
} from '@hcworkspace/ecui/cost-library/data-access';
import {
  ItemDto,
  CostLibraryService,
  CostLibraryDto,
  CostCenterDto,
} from '@hcworkspace/ecui/shared/cost-library/data-access';
import { WbsTypeClients, WbsTypeDto, WbsDto } from '@hcworkspace/ecui/work-breakdown-structures/data-access';
import { WbsAttribute } from './attributes/models/wbs-attribute';
//TODO: import should be start with '@hcworkspace/ecui/'
import { WbsTypeService } from 'libs/ecui/twineui/work-breakdown-structures/data-access/src/lib/services/wbstype.service';
import { WbsService } from 'libs/ecui/twineui/work-breakdown-structures/data-access/src/lib/services/wbs.service';
import { EstimateService } from '@hcworkspace/ecui/estimates/data-access';
import {
  AddEstimateItemUserAppData,
  AddEstimateTakeoffItem,
  AddEstimateWbsItem,
} from '@hcworkspace/ecui/estimates/data-access';
import { FeatureFacade } from '@hcworkspace/ecui/twine-persist';
import { FieldUtils, TranslationLanguageChanged } from '@hcworkspace/ecui/utils-common';
import {
  TextInputLogic,
  TextInputLogicMode,
} from '../../../../ui-common/src/lib/components/textinput/logic/text-input-logic';
import { BsHierarchicalComboBoxComponent } from '../../../../ui-common/src/lib/components/bs-combobox/bs-hierarchical-combobox/bs-hierarchical-combobox.component';
import {
  ConfirmModalData,
  NumberConfig,
  BsConfirmModalComponent,
} from '../../../../ui-common/src/lib/components/modals/bs-confirm-modal.component/bs-confirm-modal.component';
import { HierarchicalItem } from '../../../../ui-common/src/lib/components/bs-dropdown/base-dropdown/base-dropdown';
import { FileHelper } from 'libs/ecui/utils-common/src/lib/components/file-helper/file-helper';
import { KeyboardEventKey } from '../../../../ui-common/src/lib/components/common/keyboard';
import { AssemblyDto } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { CostTypeDto, CosttypeService, CostType } from '@hcworkspace/ecui/shared/cost-types/data-access';
import { UserAppDataViewModel } from '../models/user-app-data-model';
import { SnackbarEntryActionType, SnackbarEntryMessageType, SnackbarService } from '@hcworkspace/ecui/ui-common';
import { Router } from '@angular/router';

@Component({
  selector: 'twineworkspace-add-estimate-item',
  templateUrl: './add-estimate-item.component.html',
  styleUrls: ['./add-estimate-item.component.scss'],
})
export class AddEstimateItemComponent implements OnInit, OnDestroy {
  //Title - Mostly used for checking dynamic height
  // @ViewChild('addEstimateItemTitle', { static: false }) addEstimateItemTitle: ElementRef;
  // @ViewChild('dropDownFilter', { static: false }) dropDownFilter: ElementRef;
  // @ViewChild('TakeoffTitle', { static: false }) TakeoffTitle: ElementRef;
  // @ViewChild('attributesTitle', { static: false }) attributesTitle: ElementRef;
  // @ViewChild('btnAddCancel', { static: false }) btnAddCancel: ElementRef;
  @ViewChild('divTakeoffList') divTakeoffList: ElementRef;
  @ViewChild('searchBox') searchBox: BsHierarchicalComboBoxComponent;
  @ViewChild('search') searchPanel: ElementRef;
  @Input() set attributeWbsTypeIds(value: string[]) {
    this._attributeWbsTypeIds = value;
    this.updateSelectedAttributes();
  }
  get attributeWbsTypeIds() {
    return this._attributeWbsTypeIds;
  }
  private _attributeWbsTypeIds: string[] = [];

  @Input() estimateId: string;
  @Input() projectId: string;
  @Input() singleSelectFromItemsOnly = false;
  @Input() libraryId: string;
  @Output() cancelClicked = new EventEmitter<[AddEstimateTakeoffItem[], string[]]>();
  @Output() okClicked = new EventEmitter<[AddEstimateTakeoffItem[], string[]]>();
  @Output() selectedTakeoffItemEvent = new EventEmitter<AddEstimateTakeoffItem>();

  costLibraryItems: AddEstimateTakeoffItem[] = [];
  allCostLibraryItems: ItemDto[] = [];
  allCostLibraryItemsWithDeleted: ItemDto[] = [];
  costLibraries: CostLibraryDto[] = [];
  wbsTypeLevels: WbsTypeDto[];
  allTopWbsTypes: WbsTypeDto[];
  allWbsTypes: WbsTypeDto[];
  allWbsDtos: WbsDto[];
  allCostTypeDtos: CostTypeDto[];
  showAttributeChoices = false;
  attributes: WbsAttribute[] = [];
  wbsHierarchyDtos: WbsTypeDto[];
  addEstimateItemUserAppData: AddEstimateItemUserAppData = new AddEstimateItemUserAppData();
  userAppData: UserAppDataViewModel = new UserAppDataViewModel();
  selectedCostLibraryItemsOrAssemblies: AddEstimateTakeoffItem[] = [];
  flatWbses: AddEstimateWbsItem[] = [];
  wbses: AddEstimateWbsItem[] = [];
  leafWbsHierarchyId: string;
  selectedEstimateWbsItem: AddEstimateWbsItem;
  selectedParentEstimateWbsItems: AddEstimateWbsItem[] = [];
  private unsubscribe = new Subject<void>();
  private subjectCount = new Subject<Number>();
  private count = 0;
  private attributesCount = 0;
  itemsOrAssemblyLoaded = false;
  loading = false;
  takeoffList: AddEstimateTakeoffItem[] = [];
  maxCharItemsOrAssemblies: string = '';
  itemCodeStyleWidth: number;
  //allWbsTypes$: Observable<WbsTypeDto[]>;
  //allWbsDtos$: Observable<WbsDto[]>;
  selectedTakeoffItemIndex = -1;
  featureFlagData$ = this.featureFacade.featureFlagData$;
  index = -1;
  readonly numberConfig = new NumberConfig();
  private duplicateItem: AddEstimateTakeoffItem;

  //---------for Drag and Drop---------
  draggedData: AddEstimateTakeoffItem;

  //-----------for Multiselect-----------
  isSearchFieldOnFocus: boolean = false;
  selectedIndexes: AddEstimateTakeoffItem[] = [];
  selectedTakeoffItems: AddEstimateTakeoffItem[] = [];
  previouslySelected: AddEstimateTakeoffItem;
  previouslySelectedTakeoffItems: AddEstimateTakeoffItem;
  costCenter: CostCenterDto;
  source: { id: string; name: string; childList: { id: string; name: string; iconName: string }[] }[] = [];
  showNoDataFound = false;
  searchedInputText: string;
  wbsHeadingCode: string;
  dropdownIndex = -1;
  selectedBrowseItem: string;
  allAssemblies: AssemblyDto[];
  accept = FileHelper.acceptImageExts;
  //costTypeTemplate: CostTypeDto[];
  costTypeIconsInUse: string[] = [];
  costTypeCodeToIcons: { [costTypeCode: string]: string } = {};
  noneWbsId: string;

  private translationLanguageChanged: TranslationLanguageChanged;
  @ViewChild('duplicateItemModal') duplicateItemModal: BsConfirmModalComponent;

  constructor(
    private systemWbsesFacade: SystemwbsesFacade,
    private costLibraryFacade: CostLibrariesFacade,
    private costLibraryService: CostLibraryService,
    private costTypeService: CosttypeService,
    private wbsTypeService: WbsTypeService,
    private wbsService: WbsService,
    private applicationSettingsFacade: ApplicationSettingsFacade,
    private featureFacade: FeatureFacade,
    private translation: TranslocoService,
    private estimateService: EstimateService,
    private assembliesFacade: AssembliesFacade,
    private readonly _snackbarService: SnackbarService,
    private router: Router,
  ) {
    this.numberConfig.minimumValue = 1;
    this.numberConfig.maximumValue = 10;
    this.numberConfig.incrementalMaxValue = this.numberConfig.maximumValue + 1;
    this.numberConfig.logic = new TextInputLogic(TextInputLogicMode.Integer);
    this.numberConfig.logic.setInitialValue(this.numberConfig.minimumValue);
    this.numberConfig.logic.numberMinimumValue = this.numberConfig.minimumValue;
    this.numberConfig.logic.numberMaximumValue = this.numberConfig.maximumValue;

    this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());
  }

  private getCostCenterIdFromLibraryId(libraryId: string): string {
    let costCenterId = '';
    if (libraryId) {
      const parts = libraryId.split('@');
      if (parts.length > 1) costCenterId = parts[1];
    }

    return costCenterId;
  }

  ngOnInit() {
    // Need to use the service directly to get all the wbs types.
    // The facade/persist doesn't seem to support getting multiple wbs type hierarchies separately.
    //this.costTypeTemplate = CostTypeTemplates.getTemplates();
    this.selectedBrowseItem = AddEstimateBrowseType.Item;
    const allWbsTypes$ = this.wbsTypeService.getWbsTypes();
    const allWbsDtos$ = this.wbsService.getWbses();
    const allCostTypes$ = this.costTypeService.getAllCostTypes();

    this.costLibraryFacade.costLibrariesWithCostCenters();
    this.systemWbsesFacade.loadAllSystemWbses();

    combineLatest([
      this.costLibraryFacade.allCostlibraries$,
      this.systemWbsesFacade.allSystemWbses$,
      allWbsTypes$,
      allWbsDtos$,
      allCostTypes$,
      this.applicationSettingsFacade.userAppData$,
      //this.estimateService.get()
    ])
      .pipe(take(1))
      .subscribe(([costLibraries, wbsTypes, allWbsTypes, allWbsDtos, allCostTypeDtos, userAppDataDto]) => {
        this.costLibraries = this.singleSelectFromItemsOnly
          ? costLibraries
              .filter((oc) => oc.id === this.libraryId)
              .sort((a, b) => FieldUtils.compareStrings(a.name, b.name))
          : costLibraries
              .filter((oc) => oc.isOnline === true)
              .sort((a, b) => FieldUtils.compareStrings(a.name, b.name));

        //allSystemWbses$ are only the top level types now, but will leave the filter in place in case it changes back to all wbs types again
        this.allTopWbsTypes = wbsTypes.filter(
          (wt) => wt.parentWorkBreakDownTypeId == null && wt.wbsTypeClient === WbsTypeClients.system
        );

        // TODO: Include all estimate WBSes
        // For now, just those specific to the estimate
        allWbsTypes
          .filter(
            (wt) =>
              wt.parentWorkBreakDownTypeId == null &&
              wt.wbsTypeClient === WbsTypeClients.estimate &&
              wt.clientId === this.estimateId
          )
          .forEach((wt) => {
            // TODO: Project-specific only in the future
            /*const est = estimates.firstOrDefault(
              me => me.projectId && me.id === wt.clientId && me.projectId === this.projectId
            if (est) */
            {
              this.allTopWbsTypes.push(wt);
            }
          });
        this.allWbsTypes = allWbsTypes;

        this.allWbsDtos = allWbsDtos;

        CostType.cleanupCostTypes(allCostTypeDtos);

        this.allCostTypeDtos = allCostTypeDtos;
        this.initializeCostTypeCodeToIcons(this.allCostTypeDtos);

        this.userAppData.loadFromDto(userAppDataDto);
        if (this.userAppData && this.userAppData.value && this.userAppData.value.estimateTakeoffItemsPickWindow) {
          this.addEstimateItemUserAppData = new AddEstimateItemUserAppData(
            this.userAppData.value.estimateTakeoffItemsPickWindow
          );
        }

        this.applyUserAppData();

        //system wbstypes, and this estimate's wbstypes
        this.attributes = [];
        this.allTopWbsTypes.forEach((wbsType) => {
          if (wbsType.isOnline === true || wbsType.wbsTypeClient === WbsTypeClients.estimate) {
            const attribute = new WbsAttribute(wbsType, this.allWbsTypes, this.allWbsDtos);
            attribute.included = false; //TODO: include if this wbs type is in saved list
            this.attributes.push(attribute);
          }
        });

        // Fix for build server error: An error was thrown in afterAll
        this.attributes.sort((a, b) =>
          a && a.wbsType && a.wbsType.name && b && b.wbsType && b.wbsType.name
            ? FieldUtils.compareStrings(a.wbsType.name, b.wbsType.name)
            : 0
        );

        // Apply selected
        this.updateSelectedAttributes();
        this.updateSelectedAttributesCount();
      });

    this.costLibraryFacade.loadError$.pipe(takeUntil(this.unsubscribe)).subscribe((error) => {
      if (error) {
        this.router.navigate([localStorage.getItem('selectedFeature')], { queryParams: { isNotFound: true } });      

        // this.onCancelAddItems();
        this.showSnackbar(this.translation.translate('errorMessageForServiceFailures.loadingData'), SnackbarEntryMessageType.Error);
        if (this.costLibraryFacade.clearCostLibraryError)
            this.costLibraryFacade.clearCostLibraryError();
      }
    });
    // moved outside ngInit, and tweaked to not use "selected WbsTypes" feature of NGRX.  That feature is bad because other components might be listening and react
    // when you mean that state info to be local
    /* 
    this.systemWbsesFacade.getSelectedWbsTypes$.pipe(takeUntil(this.unsubscribe)).subscribe((selectedWbsTypes) => {
      if (true) {
        this.subjectCount.next(--this.count);
        if (selectedWbsTypes && selectedWbsTypes.length > 0) {
          this.wbsTypeLevels = selectedWbsTypes.filter((f) => f.parentWorkBreakDownTypeId != null);

          if (this.wbsTypeLevels && this.wbsTypeLevels.length > 0) {
            this.leafWbsHierarchyId = this.wbsTypeLevels.last().id;
          }

          this.flatWbses = [];
          let parentWbsIds: string[] = [];
          const wbsTypeLevelsWithWbsItems = this.wbsTypeLevels
            .filter((t) => t.wbses != null && t.wbses.length > 0)
            .sort((a, b) => b.order - a.order);

          if (
            wbsTypeLevelsWithWbsItems &&
            wbsTypeLevelsWithWbsItems.length > 0 &&
            wbsTypeLevelsWithWbsItems[0].id === this.leafWbsHierarchyId
          ) {
            wbsTypeLevelsWithWbsItems.forEach((t) => {
              let t_wbses = t.wbses;

              if (parentWbsIds && parentWbsIds.length > 0) {
                t_wbses = t_wbses.filter((wbs) => parentWbsIds.indexOf(wbs.id) > -1);
                parentWbsIds = [];
              }

              t_wbses.forEach((wbs) => {
                this.flatWbses.push(new AddEstimateWbsItem(wbs));

                if (wbs.parentWorkBreakDownId != undefined) {
                  parentWbsIds.push(wbs.parentWorkBreakDownId);
                }
              });
            });
          }

          if (this.flatWbses.length > 0) {
            this.wbses = this.formWbses(this.flatWbses);
          } else {
            if (this.selectedBrowseItem === AddEstimateBrowseType.Item) {
              //MEPTW-2479
              // if (!this.singleSelectFromItemsOnly) {
              this.selectedCostLibraryItemsOrAssemblies = this.costLibraryItems;
              this.costTypeIconsInUse = this.getIconInUseForSelectedItems();
              //this.getCostTypeInUseForSelectedWBS();
              // }
            } else if (this.selectedBrowseItem === AddEstimateBrowseType.Assembly) {
              const selectedAssemblies = this.allAssemblies.filter(
                (assemblies) =>
                  assemblies.libraryId === this.addEstimateItemUserAppData.selectedCostLibraryIdWithCostCenter
              );

              const costCenterId = this.getCostCenterIdFromLibraryId(
                this.addEstimateItemUserAppData.selectedCostLibraryIdWithCostCenter
              );
              this.selectedCostLibraryItemsOrAssemblies = selectedAssemblies.map((assemblyDto) =>
                AddEstimateTakeoffItem.createFromAssemblyDto(assemblyDto, costCenterId)
              );
            }
          }
        }
      }
    });
    */
    AddEstimateWbsItem.wbsItem.pipe(takeUntil(this.unsubscribe)).subscribe((estimateWbsItem) => {
      this.selectedIndexes = [];
      if (this.singleSelectFromItemsOnly) {
        this.takeoffList = [];
      }
      this.previouslySelected = undefined;
      if (this.selectedEstimateWbsItem) {
        this.selectedEstimateWbsItem.isSelected = false;
      }

      this.selectedParentEstimateWbsItems.forEach((spw) => (spw.isSelected = false));
      if (estimateWbsItem.parentWorkBreakDownId) {
        this.parentWbsItemSelection(estimateWbsItem.parentWorkBreakDownId);
      }

      estimateWbsItem.isSelected = true;
      this.selectedEstimateWbsItem = estimateWbsItem;

      if (this.selectedBrowseItem === AddEstimateBrowseType.Item) {
        this.selectedCostLibraryItemsOrAssemblies = this.costLibraryItems.filter((clItem) => {
          const workBreakDownIds = [];
          Object.keys(clItem.workBreakDownIds).forEach((key) => {
            const wbsId = clItem.workBreakDownIds[key];
            workBreakDownIds.push(wbsId);
          });
          return workBreakDownIds.indexOf(this.selectedEstimateWbsItem.id) > -1;
        });
        //this.getCostTypeInUseForSelectedWBS();
        this.costTypeIconsInUse = this.getIconInUseForSelectedItems();
      }
      if (this.selectedBrowseItem === AddEstimateBrowseType.Assembly) {
        const libraryIdWithCostCenter = this.addEstimateItemUserAppData.selectedCostLibraryIdWithCostCenter;
        const libraryId = this.addEstimateItemUserAppData.selectedCostLibraryId;
        const assemblies = this.allAssemblies.filter((assembly) => {
          return assembly.libraryId === libraryIdWithCostCenter || assembly.libraryId === libraryId;
        });

        const selectedAssemblies = assemblies.filter((assemblyDto) => {
          let workBreakDownIds = {};
          if (assemblyDto.workBreakDownIds) workBreakDownIds = assemblyDto.workBreakDownIds;
          else if (assemblyDto['wbses']) workBreakDownIds = assemblyDto['wbses'];

          const ids = workBreakDownIds ? Object.values(workBreakDownIds) : [];
          return ids.indexOf(this.selectedEstimateWbsItem.id) > -1;
        });

        const costCenterId = this.getCostCenterIdFromLibraryId(libraryIdWithCostCenter);

        this.selectedCostLibraryItemsOrAssemblies = selectedAssemblies.map((assemblyDto) =>
          AddEstimateTakeoffItem.createFromAssemblyDto(assemblyDto, costCenterId)
        );
      }
    });

    this.subjectCount.pipe(takeUntil(this.unsubscribe)).subscribe((value) => {
      this.itemsOrAssemblyLoaded = value > 0;
    });

    this.assembliesFacade.loadAllAssemblies();
    this.assembliesFacade.allAssemblies$.subscribe((allAssemblies) => {
      if (allAssemblies) {
        this.allAssemblies = allAssemblies;
      }
    });

    this.assembliesFacade.error$.pipe(takeUntil(this.unsubscribe)).subscribe((error) => {
      if (error) {
        this.router.navigate([localStorage.getItem('selectedFeature')], { queryParams: { isNotFound: true } }); 
        // this.onCancelAddItems();
        this.showSnackbar(this.translation.translate('errorMessageForServiceFailures.loadingData'), SnackbarEntryMessageType.Error);
        this.assembliesFacade.clearAssemblyError();
      }
    });
    this.costTypeIconsInUse = this.getIconInUseForSelectedItems();
  }


  organizeByWbsSetSelectedWbsTypes (selectedWbsTypes: WbsTypeDto[]) {
    this.subjectCount.next(--this.count);
    if (selectedWbsTypes && selectedWbsTypes.length > 0) {
      this.wbsTypeLevels = selectedWbsTypes.filter((f) => f.parentWorkBreakDownTypeId != undefined);

      if (this.wbsTypeLevels && this.wbsTypeLevels.length > 0) {
        this.leafWbsHierarchyId = this.wbsTypeLevels.last().id;
      }

      this.flatWbses = [];
      let parentWbsIds: string[] = [];
      const wbsTypeLevelsWithWbsItems = this.wbsTypeLevels
        .filter((t) => t.wbses != undefined && t.wbses.length > 0)
        .sort((a, b) => b.order - a.order);

      if (
        wbsTypeLevelsWithWbsItems &&
        wbsTypeLevelsWithWbsItems.length > 0 &&
        wbsTypeLevelsWithWbsItems[0].id === this.leafWbsHierarchyId
      ) {
        wbsTypeLevelsWithWbsItems.forEach((t) => {
          let t_wbses = t.wbses;

          if (parentWbsIds && parentWbsIds.length > 0) {
            t_wbses = t_wbses.filter((wbs) => parentWbsIds.indexOf(wbs.id) > -1);
            parentWbsIds = [];
          }

          t_wbses.forEach((wbs) => {
            this.flatWbses.push(new AddEstimateWbsItem(wbs));

            if (wbs.parentWorkBreakDownId != undefined) {
              parentWbsIds.push(wbs.parentWorkBreakDownId);
            }
          });
        });
      }

      if (this.flatWbses.length > 0) {
        this.wbses = this.formWbses(this.flatWbses);
      } else {
        if (this.selectedBrowseItem === AddEstimateBrowseType.Item) {
          //MEPTW-2479
          // if (!this.singleSelectFromItemsOnly) {
          this.selectedCostLibraryItemsOrAssemblies = this.costLibraryItems;
          this.costTypeIconsInUse = this.getIconInUseForSelectedItems();
          //this.getCostTypeInUseForSelectedWBS();
          // }
        } else if (this.selectedBrowseItem === AddEstimateBrowseType.Assembly) {
          const selectedAssemblies = this.allAssemblies.filter(
            (assemblies) =>
              assemblies.libraryId === this.addEstimateItemUserAppData.selectedCostLibraryIdWithCostCenter
          );

          const costCenterId = this.getCostCenterIdFromLibraryId(
            this.addEstimateItemUserAppData.selectedCostLibraryIdWithCostCenter
          );
          this.selectedCostLibraryItemsOrAssemblies = selectedAssemblies.map((assemblyDto) =>
            AddEstimateTakeoffItem.createFromAssemblyDto(assemblyDto, costCenterId)
          );
        }
      }
    }
  }
  
  languageChanged() {
    this.numberConfig.logic.localeChanged();
  }

  ngOnDestroy() {
    this.unsubscribe.next();
    this.unsubscribe.complete();
    this.translationLanguageChanged.destroy();
  }

  initialize() {
    setTimeout(() => {
      const button = document.getElementById('addEstimateItemCostLibrariesButton');
      if (button) {
        button.focus();
      }
    }, 0);
  }

  clear() {
    this.costLibraryItems = [];
    this.costLibraries = [];
    this.wbsTypeLevels = [];
    this.allTopWbsTypes = [];
    this.wbsHierarchyDtos = [];
    this.addEstimateItemUserAppData = new AddEstimateItemUserAppData();
    this.selectedCostLibraryItemsOrAssemblies = [];
    this.wbses = [];
    this.leafWbsHierarchyId = undefined;
    this.takeoffList = [];
    this.draggedData = undefined;
  }

  parentWbsItemSelection(parentId: string) {
    const parentEstWbsItem = this.flatWbses.find((fw) => fw.id === parentId);
    if (parentEstWbsItem) {
      this.selectedParentEstimateWbsItems.push(parentEstWbsItem);
      parentEstWbsItem.isSelected = true;
      parentEstWbsItem.isExpanded = true;
      if (parentEstWbsItem.parentWorkBreakDownId) {
        this.parentWbsItemSelection(parentEstWbsItem.parentWorkBreakDownId);
      }
    }
  }

  estimateCostLibraryChanged(id: string, fromUserAppData: boolean = false) {
    let costLibraryId: string;
    let costCenterId: string;

    if (id.includes('@')) {
      const selectedId = id.split('@');
      costLibraryId = selectedId[0];
      costCenterId = selectedId[1];
    } else {
      costLibraryId = id;
      costCenterId = undefined;
    }

    if (
      fromUserAppData ||
      this.addEstimateItemUserAppData.selectedCostLibraryId !== costLibraryId ||
      this.addEstimateItemUserAppData.selectedCostCenterId !== costCenterId
    ) {
      this.addEstimateItemUserAppData.selectedCostLibraryId = costLibraryId;
      this.addEstimateItemUserAppData.selectedCostCenterId = costCenterId;
      const costLibrary = this.costLibraries.find((cl) => cl.id === costLibraryId);
      let wbsType: WbsTypeDto;

      if (costLibrary) {
        if (costLibrary.workBreakdownTypeIds && costLibrary.workBreakdownTypeIds.length > 0) {
          const wbsTypes = this.allTopWbsTypes.filter((wbs) => costLibrary.workBreakdownTypeIds.indexOf(wbs.id) > -1);
          this.wbsHierarchyDtos = wbsTypes.filter((i) => i.isOnline);
          this.wbsHierarchyDtos = [...this.wbsHierarchyDtos, this.noneWbsType()];
          if (this.wbsHierarchyDtos && this.wbsHierarchyDtos.length > 0) {
            if (fromUserAppData && this.addEstimateItemUserAppData.selectedWbsTypeId) {
              wbsType = this.wbsHierarchyDtos.find((wt) => wt.id === this.addEstimateItemUserAppData.selectedWbsTypeId);
            }

            if (!wbsType) {
              wbsType = this.wbsHierarchyDtos[0];
            }
            this.organizeByWbsChanged(wbsType.id, true);
          } else {
            this.wbsHierarchyDtos = [];
            this.organizeByWbsChanged(undefined, true);
          }
        } else {
          this.wbsHierarchyDtos = [this.noneWbsType()];
          wbsType = this.wbsHierarchyDtos[0];
          this.organizeByWbsChanged(this.wbsHierarchyDtos[0].id, true);
        }

        this.costLibraryItems = [];
        // this.subjectCount.next(++this.count);
        this.loading = true;
        this.costLibraryService
          .getLibraryForSpreadsheet(costLibraryId)
          .pipe(takeUntil(this.unsubscribe))
          .subscribe(
            (allCostLibraryData) => {
              // this.subjectCount.next(--this.count);
              if (allCostLibraryData && allCostLibraryData.items && allCostLibraryData.items.length > 0) {
                allCostLibraryData.items.forEach((item) => {
                  // get rid of any "empty" costs
                  const costs = item.costs;
                  item.costs = {};
                  Object.keys(costs).forEach((costTypeCode) => {
                    if (costs[costTypeCode].costTypeId) item.costs[costTypeCode] = costs[costTypeCode];
                  });
                });

                // don't allow deleted library items
                this.allCostLibraryItems = allCostLibraryData.items.filter((item) => !item.isDeleted);
                // allow deleted library items
                this.allCostLibraryItemsWithDeleted = allCostLibraryData.items;
                if (this.allCostLibraryItems) {
                  this.allCostLibraryItems.forEach((itemDto, idx, items) => {
                    this.costLibraryItems.push(AddEstimateTakeoffItem.createFromItemDto(itemDto, costCenterId));
                    if (idx === items.length - 1) {
                      this.loading = false;
                    }
                  });
                } else {
                  this.loading = false;
                }
                if (this.wbsHierarchyDtos.length === 0) {
                  this.selectedCostLibraryItemsOrAssemblies = this.costLibraryItems;
                  //this.getCostTypeInUseForSelectedWBS();
                  this.costTypeIconsInUse = this.getIconInUseForSelectedItems();
                } else {
                  if (this.addEstimateItemUserAppData.selectedWbsTypeId === this.noneWbsId) {
                    this.organizeByWbsChanged(wbsType.id, true);
                  }
                }
                this.costTypeIconsInUse = this.getIconInUseForSelectedItems();
              } else {
                this.loading = false;
              }
            },
            (error) => {
              // handle errors - show snackbar
              if (error) {
                this.router.navigate([localStorage.getItem('selectedFeature')], { queryParams: { isNotFound: true } }); 
                // this.onCancelAddItems();
                this.showSnackbar(this.translation.translate('errorMessageForServiceFailures.loadingData'), SnackbarEntryMessageType.Error);
              }
            }
          );
      }
    }
  }

  // Snackbar stuff
  public showSnackbar(message: string, messageType = SnackbarEntryMessageType.Success, actionType = SnackbarEntryActionType.None) {
    this._snackbarService.show('Cost Library', messageType, message, actionType);
  }

  organizeByWbsChanged(wbsId: string, refresh: boolean = false) {
    //clear the search dropdown while changing the CL/WBS from the CL/WBS dropdown
    this.searchTextClear();
    if (this.addEstimateItemUserAppData.selectedWbsTypeId === wbsId && !refresh) {
      return;
    }

    this.addEstimateItemUserAppData.selectedWbsTypeId = wbsId;
    this.selectedCostLibraryItemsOrAssemblies = [];
    this.selectedEstimateWbsItem = undefined;
    this.selectedIndexes = [];
    this.previouslySelected = undefined;
    this.wbses = [];
    this.flatWbses = [];

    if (wbsId) {
      const wbsType = this.allTopWbsTypes.find((wbs) => wbs.id === wbsId);
      if (wbsType) {
        const selectedWbsTypes = this.allWbsTypes.filter(wt => wt.rootWorkBreakDownTypeId == wbsType.rootWorkBreakDownTypeId);
        //this.systemWbsesFacade.selectWbsTypes(wbsType.rootWorkBreakDownTypeId);
        //setTimeout( () => this.organizeByWbsSetSelectedWbsTypes(selectedWbsTypes)); 
        selectedWbsTypes.forEach(wt => {
          if ( ! wt.wbses)
            wt.wbses = this.allWbsDtos.filter(wi => wi.workBreakDownTypeId == wt.id);
        });
        this.organizeByWbsSetSelectedWbsTypes(selectedWbsTypes); 
        this.subjectCount.next(++this.count);
      } else {
        this.filterCostLibraryItemsOrAssemblies();
      }
    }
    if (!this.userAppData.value)
      this.userAppData.value = {
        estimateTakeoffItemsPickWindow: undefined,
        settings: {},
      };

    this.userAppData.value.estimateTakeoffItemsPickWindow = this.addEstimateItemUserAppData;
    this.applicationSettingsFacade.saveUserAppSettings(this.userAppData.toDto());
  }

  formWbses(wbses: AddEstimateWbsItem[]): AddEstimateWbsItem[] {
    const result: AddEstimateWbsItem[] = [];
    wbses
      .filter((wbs) => wbs.parentWorkBreakDownId == null)
      .sort(AddEstimateWbsItem.compare)
      .forEach((wbs) => {
        wbs.levelNo = 1;
        result.push(wbs);
        this.formWbes(wbses, wbs);
      });

    return result;
  }

  formWbes(wbses: AddEstimateWbsItem[], parentWbs: AddEstimateWbsItem) {
    wbses
      .filter((wbs) => wbs.parentWorkBreakDownId === parentWbs.id)
      .sort(AddEstimateWbsItem.compare)
      .forEach((wbs) => {
        wbs.levelNo = parentWbs.levelNo + 1;
        parentWbs.children.push(wbs);
        this.formWbes(wbses, wbs);
      });
  }

  //Don't delete it useful for responsive design
  // get addEstimateItemTitleHeight(): number {

  //   if (this.addEstimateItemTitle && this.dropDownFilter) {
  //     const addEstimateItemTitle = (this.addEstimateItemTitle.nativeElement as HTMLElement);
  //     const dropDownFilter = (this.dropDownFilter.nativeElement as HTMLElement);

  //     if (addEstimateItemTitle && dropDownFilter) {
  //       return addEstimateItemTitle.clientHeight + dropDownFilter.clientHeight;
  //     }
  //   }
  //   return 0;
  // }

  // get TakeoffTitleHeight(): number {
  //   if (this.TakeoffTitle) {
  //     const TakeoffTitle = (this.TakeoffTitle.nativeElement as HTMLElement);

  //     if (TakeoffTitle) {
  //       return TakeoffTitle.clientHeight;
  //     }
  //   }
  //   return 0;
  // }

  // get attributesTitleHeight(): number {
  //   if (this.attributesTitle && this.btnAddCancel) {
  //     const attributesTitle = (this.attributesTitle.nativeElement as HTMLElement);
  //     const btnAddCancel = (this.btnAddCancel.nativeElement as HTMLElement);

  //     if (attributesTitle && btnAddCancel) {
  //       return attributesTitle.clientHeight + btnAddCancel.clientHeight;
  //     }
  //   }
  //   return 0;
  // }

  updateSelectedAttributes() {
    /* This only includes. We must both include or exclude this.attributes based on contents of this.attributeWbsTypeIds
    if (this.attributeWbsTypeIds && this.attributeWbsTypeIds.length) {
      this.attributeWbsTypeIds.forEach(tid => {
        let attr = this.attributes.firstOrDefault(at => at.wbsType && at.wbsType.id === tid);
        if (attr) {
          attr.included = true;
        }
      });
    }
    */

    if (this.attributes) {
      this.attributes.forEach((a) => {
        a.included = this.attributeWbsTypeIds && this.attributeWbsTypeIds.includes(a.wbsType.id);
      });
    }
  }

  updateSelectedAttributesCount() {
    let c = 0;

    if (!this.attributes) return;

    this.attributes.forEach((choice) => {
      if (choice.included) {
        ++c;
      }
    });

    this.attributesCount = c;
  }

  updateAttributeWbsTypeIds() {
    let index = 0;

    if (!this.attributes) return;

    this.attributes.forEach((choice) => {
      if (choice.included) {
        this.attributeWbsTypeIds[index] = choice.wbsType.id;
        ++index;
      }
    });

    this.attributeWbsTypeIds.splice(index);
  }

  handleClickAttribute(index: number) {
    const attribute = this.attributes[index];
    attribute.included = !attribute.included;

    //newly added ones should be initially expanded
    if (attribute.included) {
      attribute.expanded = true;

      //scroll it to the top
      window.setTimeout(() => {
        //scroll it to the top of the container
        const container = document.getElementById('attribute-container');
        if (container) {
          const att = document.getElementById('attribute' + attribute.wbsType.id);
          if (att) {
            const top = att.offsetTop;
            container.scrollTop = top;
          }
        }
      }, 100);
    }

    this.updateAttributeWbsTypeIds();
    this.updateSelectedAttributesCount();
    this.showAttributeChoices = false;
  }

  onKeyDownAttribute(event: KeyboardEvent, index: number) {
    if (event.key === KeyboardEventKey.Enter || event.key === KeyboardEventKey.Space) {
      this.handleClickAttribute(index);
    } else if (event.key === KeyboardEventKey.ArrowDown && index < this.attributes.length - 1) {
      const att = document.getElementById('attribute-choice-' + (index + 1));
      if (att) {
        event.preventDefault();
        event.stopPropagation();
        event.cancelBubble = true;
        att.focus();
      }
    } else if (event.key === KeyboardEventKey.ArrowUp && index > 0) {
      const att = document.getElementById('attribute-choice-' + (index - 1));
      if (att) {
        event.preventDefault();
        event.stopPropagation();
        event.cancelBubble = true;
        att.focus();
      }
    } else if (event.key === KeyboardEventKey.Escape) {
      this.showAttributeChoices = false;
    }
  }

  onAddAttributes() {
    this.showAttributeChoices = !this.showAttributeChoices;

    // close the opened accordion
    this.attributes.forEach((attribute) => {
        attribute.expanded = false;
    });

    setTimeout(() => {
      const ac = document.getElementById('attribute-choice-0');
      if (ac) {
        ac.focus();
      }
    }, 200);
  }

  onKeyAddAttributes(event: KeyboardEvent) {
    if (event.key === KeyboardEventKey.Space || event.key === KeyboardEventKey.Enter) {
      if (event.preventDefault) event.preventDefault();
      if (event.stopPropagation) event.stopPropagation();
      this.onAddAttributes();
    }
  }

  onBlurAttributeChoice() {
    setTimeout(() => {
      const focusedElement = document.activeElement;
      if (focusedElement && !focusedElement.id.startsWith('attribute-choice')) {
        this.showAttributeChoices = false;
      }
    }, 20);
  }

  private lookupItemById(id: string, itemGotDeleted: boolean): ItemDto {
    let allCostLibraryItems;

    if (itemGotDeleted) {
      allCostLibraryItems = cloneDeep(this.allCostLibraryItemsWithDeleted.firstOrDefault((i) => i.id === id));
      return allCostLibraryItems;
    }

    allCostLibraryItems = cloneDeep(this.allCostLibraryItems.firstOrDefault((i) => i.id === id));

    return allCostLibraryItems;
  }

  addItemToTakeoff(items: AddEstimateTakeoffItem[]) {
    //revoked the changes (comment out for bugfix/MEPTW-1796 - the item code should be copied as is).
    //According to the requirement on Takeoff panel should have both  WBS minor code and CL item code separated by a Colon.
    //Instead for bugfix/MEPTW-1796, made changes in estimate component to display only CL item code.
    let code = '';
    if (this.selectedEstimateWbsItem && this.selectedEstimateWbsItem.code) {
      code = this.selectedEstimateWbsItem.code.trim();
    }

    if (this.wbsHeadingCode) {
      code = this.wbsHeadingCode.trim();
    }

    const costLibraryId = this.addEstimateItemUserAppData.selectedCostLibraryId;

    this.takeoffList.push(
      ...items.map((item) => {
        //if (this.selectedBrowseItem === AddEstimateBrowseType.Item.toString()) item.isAssembly = false;

        // if (this.selectedBrowseItem === AddEstimateBrowseType.Assembly.toString())
        //   item.isAssembly = true;

        const result: AddEstimateTakeoffItem = AddEstimateTakeoffItem.duplicateForAddList(
          item,
          costLibraryId,
          (id: string, itemGotDeleted: boolean) => this.lookupItemById(id, itemGotDeleted)
        );

        //result.takeoffCode = item.code;
        result.code = item.code;
        result.descriptionLogic.setInitialValue(result.description);
        return result;
      })
    );

    setTimeout(() => {
      if (this.divTakeoffList && this.divTakeoffList.nativeElement) {
        const element = this.divTakeoffList.nativeElement as HTMLElement;
        if (element) {
          element.scrollTop = element.scrollHeight;
        }
      }
    }, 0);
  }

  onKeypressPreventDefault(event: KeyboardEvent) {
    event.preventDefault();
    event.stopPropagation();
  }

  onKeyupSelectedItems(event: KeyboardEvent, item: AddEstimateTakeoffItem, index: number) {
    if (event.key === KeyboardEventKey.Space || event.key === KeyboardEventKey.Enter) {
      if (this.selectedIndexes === undefined || this.selectedIndexes.length === 0) this.onRowSelection(item, event);
      this.addItemToTakeoff(this.selectedIndexes);
    }

    if (event.key === KeyboardEventKey.ArrowUp || (event.shiftKey && event.key === KeyboardEventKey.Tab)) {
      if (index > 0) {
        event.preventDefault();
        const selectedCostLibraryItem = this.selectedCostLibraryItemsOrAssemblies[index - 1];
        if ((event.shiftKey && event.key !== KeyboardEventKey.Tab) || event.ctrlKey) {
          this.onRowSelection(this.selectedCostLibraryItemsOrAssemblies[index - 1], event);
        } else {
          this.selectedIndexes = [selectedCostLibraryItem];
          this.previouslySelected = selectedCostLibraryItem;
        }
        const element = selectedCostLibraryItem.divElement;
        if (element) {
          element.nativeElement.focus();
        }
      }
    }

    if (event.key === KeyboardEventKey.ArrowDown || (event.key === KeyboardEventKey.Tab && !event.shiftKey)) {
      if (index < this.selectedCostLibraryItemsOrAssemblies.length - 1) {
        event.preventDefault();
        if (this.selectedCostLibraryItemsOrAssemblies && index < this.selectedCostLibraryItemsOrAssemblies.length) {
          const selectedCostLibraryItem = this.selectedCostLibraryItemsOrAssemblies[index + 1];

          if (event.shiftKey || event.ctrlKey) {
            this.onRowSelection(this.selectedCostLibraryItemsOrAssemblies[index + 1], event);
          } else {
            this.selectedIndexes = [selectedCostLibraryItem];
            this.previouslySelected = selectedCostLibraryItem;
          }
          const element = selectedCostLibraryItem.divElement;

          if (element) {
            element.nativeElement.focus();
          }
        }
      } else {
        if (this.takeoffList.length > 0) {
          this.selectedTakeoffItems = [];
          this.selectedTakeoffItems.push(this.takeoffList[0]);
        }
      }
    }
  }

  onKeyupSelectedTakeoffItems(event: KeyboardEvent, item: AddEstimateTakeoffItem, index: number) {
    if (event.key === KeyboardEventKey.Space || event.key === KeyboardEventKey.Enter) {
      if (this.selectedTakeoffItems === undefined || this.selectedTakeoffItems.length === 0)
        this.onTakeoffRowSelection(item, event);
    }

    if (event.key === KeyboardEventKey.ArrowUp || (event.shiftKey && event.key === KeyboardEventKey.Tab)) {
      this.clearTakeoffSelection();
      if (index > 0) {
        event.preventDefault();
        const selectedTakeoffItem = this.takeoffList[index - 1];
        if ((event.shiftKey && event.key !== KeyboardEventKey.Tab) || event.ctrlKey) {
          this.onTakeoffRowSelection(this.takeoffList[index - 1], event);
        } else {
          this.selectedTakeoffItems = [selectedTakeoffItem];
          this.previouslySelectedTakeoffItems = selectedTakeoffItem;
        }
        const element = selectedTakeoffItem.divElement;
        if (element) {
          element.nativeElement.focus();
        }
      }
    }

    if (event.key === KeyboardEventKey.ArrowDown || (event.key === KeyboardEventKey.Tab && !event.shiftKey)) {
      if (index < this.takeoffList.length - 1) {
        event.preventDefault();
        if (this.takeoffList && index < this.takeoffList.length) {
          const selectedTakeoffItem = this.takeoffList[index + 1];

          if (event.shiftKey || event.ctrlKey) {
            this.onTakeoffRowSelection(this.takeoffList[index + 1], event);
          } else {
            this.selectedTakeoffItems = [selectedTakeoffItem];
            this.previouslySelectedTakeoffItems = selectedTakeoffItem;
          }
          const element = selectedTakeoffItem.divElement;

          if (element) {
            element.nativeElement.focus();
          }
        }
      }
    }
  }

  //---------for Drag and Drop---------
  onDrag(event, item) {
    //event.dataTransfer.addElement(item.length);
    event.dataTransfer.dropEffect = 'copy';
    if (this.selectedIndexes.indexOf(item) === -1) {
      this.selectedIndexes = [];
      this.selectedIndexes.push(item);
    }
  }

  drop(event) {
    event.preventDefault();
    if (this.selectedIndexes && this.selectedIndexes.length > 0) {
      this.addItemToTakeoff(this.selectedIndexes);
      this.selectedIndexes = [];
    }
  }

  allowDrop(ev) {
    ev.preventDefault();
  }

  clearTakeoffSelection() {
    this.selectedTakeoffItems = [];
    this.takeoffList?.forEach(item => {
      item.isRowSelected = false;
    });
  }

  //-----------for Multiselect------------
  onRowSelection(item, event) {
    this.clearTakeoffSelection();
    if (this.singleSelectFromItemsOnly) {
      this.selectedIndexes = [];
      this.takeoffList = [];
      this.selectedIndexes = [item];
      this.previouslySelected = item;
      this.addItemToTakeoff(this.selectedIndexes);
    } else {
      if (event.shiftKey) {
        const firstIndex = this.selectedCostLibraryItemsOrAssemblies.indexOf(
          this.previouslySelected !== undefined ? this.previouslySelected : this.selectedCostLibraryItemsOrAssemblies[0]
        );
        const lastIndex = this.selectedCostLibraryItemsOrAssemblies.indexOf(item);
        this.selectedIndexes = [];
        this.selectedIndexes = this.selectedCostLibraryItemsOrAssemblies.slice(
          firstIndex > lastIndex ? lastIndex : firstIndex,
          lastIndex > firstIndex ? lastIndex + 1 : firstIndex + 1
        );
      } else if (event.ctrlKey) {
        if (this.selectedIndexes.indexOf(item) === -1) {
          this.selectedIndexes.push(item);
          this.previouslySelected = item;
        } else {
          this.selectedIndexes.remove(item);
          this.selectedIndexes = [...this.selectedIndexes];
        }
      } else {
        this.selectedIndexes = [];
        this.selectedIndexes.push(item);
        this.previouslySelected = item;
      }
    }
  }

  onTakeoffRowSelection(item, event) {
    if (event.shiftKey) {
      const firstIndex = this.takeoffList.indexOf(
        this.previouslySelectedTakeoffItems !== undefined ? this.previouslySelectedTakeoffItems : this.takeoffList[0]
      );
      const lastIndex = this.takeoffList.indexOf(item);
      this.selectedTakeoffItems = [];
      this.selectedTakeoffItems = this.takeoffList.slice(
        firstIndex > lastIndex ? lastIndex : firstIndex,
        lastIndex > firstIndex ? lastIndex + 1 : firstIndex + 1
      );
    } else if (event.ctrlKey) {
      if (this.selectedTakeoffItems.indexOf(item) === -1) {
        this.selectedTakeoffItems.push(item);
        this.previouslySelectedTakeoffItems = item;
      } else {
        this.selectedTakeoffItems.remove(item);
        this.selectedTakeoffItems = [...this.selectedTakeoffItems];
      }
    } else {
      this.selectedTakeoffItems = [];
      this.selectedTakeoffItems.push(item);
      this.previouslySelectedTakeoffItems = item;
      this.takeoffList?.forEach(i => {
         i.isRowSelected = false;
      });
      item.isRowSelected = true;
    }
  }

  addItemToTakeoffOnDoubleClick(item: AddEstimateTakeoffItem) {
    if (!this.singleSelectFromItemsOnly) this.addItemToTakeoff([item]);
  }

  getRemovedTakeoffItem(item: AddEstimateTakeoffItem) {
    if (item) {
      //if you delete the selected row, there is no row selected
      // if (item.isRowSelected) {
      // commenting this one for multi-select Takeoff
      // this.selectedTakeoffItemIndex = -1;
      // }
      this.selectedTakeoffItems.remove(item);
      this.selectedTakeoffItems = [...this.selectedTakeoffItems];
      this.takeoffList.remove(item);

      if (this.previouslySelectedTakeoffItems === item) {
        this.previouslySelectedTakeoffItems = undefined;
      }
    }
  }

  //This method is not used
  // onSelectedTakeoffItem(item: AddEstimateTakeoffItem) {
  //   if (item && this.takeoffList) {
  //     this.selectedTakeoffItemIndex = this.takeoffList.indexOf(item);
  //   } else {
  //     this.selectedTakeoffItemIndex = -1;
  //   }
  // }

  onRemoveAttribute(wbsTypeId: string) {
    this.attributeWbsTypeIds.remove(wbsTypeId);

    this.updateSelectedAttributes();
    this.updateSelectedAttributesCount();
  }

  onExpandAttribute(wbsTypeId: string) {
    this.selectedTakeoffItems = [...this.selectedTakeoffItems];
    //do something if you want
    this.attributes.forEach((attribute) => {
      if (attribute.wbsType.id !== wbsTypeId) {
        attribute.expanded = false;
      }
    });
  }

  onCollapseAttribute() {
    this.selectedTakeoffItems = [...this.selectedTakeoffItems];
  }

  //This method is not used
  // onKeyDownSelectedTakeoffItems(event: KeyboardEvent, index: number) {
  //   if (event.keyCode === Key.Up) {
  //     if (index > 0) {
  //       let element = this.takeoffList[index - 1].divElement;

  //       if (element) {
  //         element.nativeElement.focus();
  //       }
  //     }
  //   }

  //   if (event.keyCode === Key.Down) {
  //     if (this.takeoffList && index < this.takeoffList.length) {
  //       let element = this.takeoffList[index + 1].divElement;

  //       if (element) {
  //         element.nativeElement.focus();
  //       }
  //     }
  //   }
  // }

  onAddTakeoffItems() {
    if (this.takeoffList && this.takeoffList.length > 0) {
      // MEPTW-2050 bug fix. On adding items for the second time, attribute selection is not getting updated
      this.selectedTakeoffItemIndex = -1;
      // Save WBS type ids of selected choices in attributeWbsTypeIds
      const selected = this.attributes.filter((a) => a.included);
      if (selected.length) {
        this.attributeWbsTypeIds = [];
        selected.forEach((s) => this.attributeWbsTypeIds.push(s.wbsType.id));
      }

      this.takeoffList.forEach((item) => {
        if (item.costs) {
          const costObj = {};
          for (const key in item.costs) {
            if (item.costs[key].costCenterId && item.costCenterId) {
              const cost = item.costs[key];
              if (cost.costCenterId === item.costCenterId) {
                const ctCode = ItemDto.removeCostCenterFromCostKey(key);
                costObj[ctCode] = cost;
              }
            } else {
              costObj[key] = item.costs[key];
            }
          }
          item.costs = costObj;
        }

        // When Takeoff item is assembly
        if (item.hasOwnProperty('wbses')) {
          delete Object.assign(item, { ['workBreakDownIds']: item['wbses'] })['wbses'];
        }
      });

      // To be updated in estimate's info
      this.okClicked.emit([this.takeoffList, this.attributeWbsTypeIds]);
      this.takeoffList = [];
      this.previouslySelectedTakeoffItems = undefined;
      if (this.singleSelectFromItemsOnly) {
        this.selectedIndexes = [];
        this.previouslySelected = undefined;
      }
    }
  }

  onCancelAddItems() {
    this.cancelClicked.emit([null, this.attributeWbsTypeIds]);
    this.searchTextClear();
  }

  get addButtonDisabled() {
    if (this.takeoffList && this.takeoffList.length > 0) {
      return this.takeoffList.any((t) => t.descriptionLogic.hasError);
    }
    return true;
  }

  clearSelection(data? :string) {
    if (!this.singleSelectFromItemsOnly) {
      if(data !== 'removeTakeoffPaneSelection') {
        this.selectedTakeoffItems = [];
      }
      this.selectedIndexes = [];
      this.previouslySelected = undefined;
      //this.removeFocusOfTakeoff();
      const dropDown = document.getElementById('searchList');
      if (dropDown.classList.contains('show')) dropDown.classList.remove('show');
    }
    if (this.singleSelectFromItemsOnly) {
      this.takeoffList = undefined;
      this.selectedIndexes = undefined;
    }
  }

  applyUserAppData() {
    if (this.costLibraries && this.costLibraries.length > 0) {
      let selectedCostLibrary: CostLibraryDto;
      let costCenter: CostCenterDto;

      if (this.addEstimateItemUserAppData.selectedCostLibraryId) {
        selectedCostLibrary = this.costLibraries.find(
          (cl) => cl.id === this.addEstimateItemUserAppData.selectedCostLibraryId
        );
      }

      if (!selectedCostLibrary) {
        selectedCostLibrary = this.costLibraries.find((cl) => cl.isDefault);

        if (!selectedCostLibrary) {
          selectedCostLibrary = this.costLibraries[0];
        }
      }

      if (selectedCostLibrary.costCenters && selectedCostLibrary.costCenters.length > 0) {
        if (this.addEstimateItemUserAppData.selectedCostCenterId) {
          costCenter = selectedCostLibrary.costCenters.find(
            (cc) => cc.id === this.addEstimateItemUserAppData.selectedCostCenterId
          );
        }

        if (!costCenter) {
          costCenter = selectedCostLibrary.costCenters[0];
        }
      }

      this.addEstimateItemUserAppData.selectedCostLibraryId = selectedCostLibrary.id;
      this.addEstimateItemUserAppData.selectedCostCenterId = costCenter ? costCenter.id : undefined;

      this.estimateCostLibraryChanged(this.addEstimateItemUserAppData.selectedCostLibraryIdWithCostCenter, true);
    }
  }

  // commenting this out - while assigning attributes, we want to show the user which Takeoff item is selected even when it loses focus
  // removeFocusOfTakeoff(){
  //   this.takeoffList.map(x=> x.isRowSelected = false);
  // }

  // Duplicate

  getDuplicatedTakeoffItem(item: AddEstimateTakeoffItem) {
    this.duplicateItem = item;
    // Reset
    this.numberConfig.logic.clearError();
    this.numberConfig.logic.setInitialValue(this.numberConfig.minimumValue);

    const data = new ConfirmModalData();
    data.width = '460px';

    data.title = this.translation.translate('estimates.takeoffItem.duplicateItemTooltip');
    data.paragraphs = [this.translation.translate('estimates.estimate.addEstimateItem.duplicateItemLabel')];
    data.cancelText = this.translation.translate('cancel');
    data.okText = this.translation.translate('duplicate');
    data.confirmText = '';
    data.inputLength = 2;

    this.duplicateItemModal.init(data);
    this.duplicateItemModal.show();
  }

  duplicateItemOk() {
    if (this.duplicateItem) {
      for (let i = 0; i < this.numberConfig.logic.integerValue; i++) {
        const result: AddEstimateTakeoffItem = AddEstimateTakeoffItem.duplicate(this.duplicateItem);
        //result.id = Guid.create().toString();
        result.descriptionLogic.errorCode = '';
        result.descriptionLogic.setInitialValue(result.description);
        this.takeoffList.push(result);
      }
    }
    this.duplicateItemCancel();
  }

  duplicateItemCancel() {
    this.duplicateItem = undefined;
  }

  onFieldSelection(event: HierarchicalItem) {
    const wbsSelectedItem = this.flatWbses.find((x) => x.id === event.key.split('@')[1]);
    const costLibraryWbsSelectedItem = this.costLibraryItems.find((x) => x.id === event.key.split('@')[1]);
    const assemblySelectedItem = this.allAssemblies.find((x) => x.id === event.key.split('@')[1]);
    const addItemToTakeoff: AddEstimateTakeoffItem[] = [];

    if (wbsSelectedItem) {
      wbsSelectedItem.isExpanded = true;
      AddEstimateWbsItem.wbsItem.next(wbsSelectedItem);
    }

    const costLibraryId = ''; //  TODO
    if (costLibraryWbsSelectedItem || assemblySelectedItem) {
      if (costLibraryWbsSelectedItem) addItemToTakeoff.push(costLibraryWbsSelectedItem);
      else if (assemblySelectedItem) {
        addItemToTakeoff.push(AddEstimateTakeoffItem.createFromAssemblyDto(assemblySelectedItem, costLibraryId));
      }
      const wbsType = this.wbsTypeLevels ? this.wbsTypeLevels[this.wbsTypeLevels?.length - 1].code : undefined;
      const workBreakDownIds: AddEstimateWbsItem[] = [];
      let wbsId: string;

      if(this.flatWbses.length > 0){
        addItemToTakeoff.forEach((clItemOrAssembly) => {
          wbsId = clItemOrAssembly.workBreakDownIds[wbsType];
          const leafNode = this.flatWbses.find((item) => item.id === wbsId);
          if (workBreakDownIds.indexOf(leafNode) === -1) {
            workBreakDownIds.push(leafNode);
            if (this.singleSelectFromItemsOnly) {
              leafNode.isExpanded = true;
              AddEstimateWbsItem.wbsItem.next(leafNode);
            }
          }
        });
  
        if (workBreakDownIds.length > 0) {
          workBreakDownIds.forEach((x) => {
            if (x) {
              this.wbsHeadingCode = x.code;
              this.addItemToTakeoff(addItemToTakeoff);
              if (this.singleSelectFromItemsOnly) {
                const index = this.selectedCostLibraryItemsOrAssemblies.findIndex(
                  (item) => item.id === costLibraryWbsSelectedItem.id
                );
                this.onRowSelection(this.selectedCostLibraryItemsOrAssemblies[index], {} as MouseEvent);
              }
            }
          });
        }
      }
      else {
        this.addItemToTakeoff(addItemToTakeoff);
      }

     
    }
    this.searchTextClear();
  }

  onSearch() {
    //TODO:
    const searchText = this.searchBox.searchTextLogic.value;
    if (searchText && searchText.length >= 3) {
      this.source = [];
      //filter wbs details
      let searchResult: { id: string; name: string; iconName: string }[] = [];
      searchResult = this.searchInWbs(searchText);
      if (searchResult.length > 0) this.source.push({ id: '1', name: 'Headings', childList: searchResult });
      //filter costlibrary details
      let wbsLeafNodes;
      if (this.selectedBrowseItem === AddEstimateBrowseType.Item) wbsLeafNodes = this.searchInCostLibrary(searchText);
      if (this.selectedBrowseItem === AddEstimateBrowseType.Assembly) wbsLeafNodes = this.searchInAssembly(searchText);
      const name: string =
        this.selectedBrowseItem === AddEstimateBrowseType.Item
          ? this.translation.translate('costLibrary.items')
          : this.translation.translate('costLibrary.assemblies');
      if (wbsLeafNodes.length > 0) this.source.push({ id: '2', name: name, childList: wbsLeafNodes });
      if (this.source.length === 0) {
        this.showNoDataFound = true;
      } else {
        this.showNoDataFound = false;
      }
      const dropDown = document.getElementById('searchList');
      if (!dropDown.classList.contains('show')) dropDown.classList.add('show');
      this.dropdownIndex = -1;
    }
    this.searchedInputText = this.searchBox.searchTextLogic.value;
    this.searchBox.searchTextInput.input.nativeElement.focus();
    this.deselectSelectedItem();
  }

  searchInWbs(searchText: string) {
    const searchList: AddEstimateWbsItem[] = this.flatWbses.filter(
      (x) =>
        x.name.toLowerCase().includes(searchText.toLowerCase()) ||
        x.code.toLowerCase().includes(searchText.toLowerCase())
    );

    const searchResult: { id: string; name: string; iconName: string }[] = [];
    searchResult.push(
      ...searchList.map((item) => {
        const result = {
          id: item.id,
          name: item.code + ' - ' + item.name,
          iconName: 'L' + item.levelNo,
        };
        return result;
      })
    );
    return searchResult;
  }

  searchInCostLibrary(searchText: string) {
    const searchData: AddEstimateTakeoffItem[] = this.costLibraryItems.filter((item) => {
      if (item.description && item.code)
        return (
          item.description.toLowerCase().includes(searchText.toLowerCase()) ||
          item.code.toLowerCase().includes(searchText.toLowerCase())
        );
      else {
        return item.code.toLowerCase().includes(searchText.toLowerCase());
      }
    });
    const wbsLeafNodes: { id: string; name: string; iconName: string }[] = [];

    if (searchData.length > 0) {
      const wbsType = this.wbsTypeLevels ? this.wbsTypeLevels[this.wbsTypeLevels?.length - 1].code : undefined;
      const workBreakDownIds = [];
      let wbsId: string;

      if (this.flatWbses.length > 0) {
        searchData.forEach((clItem) => {
          wbsId = clItem.workBreakDownIds[wbsType];
          const leafNode = this.flatWbses.find((item) => item.id === wbsId);
          if (workBreakDownIds.indexOf(leafNode) === -1) workBreakDownIds.push(leafNode);
        });

        if (workBreakDownIds.length > 0) {
          workBreakDownIds.forEach((x) => {
            if (x) {
              wbsLeafNodes.push({ id: x.id, name: x.code + ' - ' + x.name, iconName: 'false' });
              const items: AddEstimateTakeoffItem[] = searchData.filter(
                (data) => data.workBreakDownIds[wbsType] === x.id
              );
              wbsLeafNodes.push(
                ...items.map((item) => {
                  const result = {
                    id: item.id,
                    name: item.code + '\xa0\xa0\xa0\xa0\xa0' + (item.description == null ? '' : item.description),
                    iconName: 'true',
                  };
                  return result;
                })
              );
            }
          });
        }
      }
      else {
        wbsLeafNodes.push(
          ...searchData.map((item) => {
            const result = {
              id: item.id,
              name: item.code + '\xa0\xa0\xa0\xa0\xa0' + (item.description == null ? '' : item.description),
              iconName: 'true',
            };
            return result;
          })
        );
      }
    }

    return wbsLeafNodes;
  }

  searchInAssembly(searchText: string) {
    //assembly collection don't have cost center id along with library id, so truncate it
    let libraryId = this.addEstimateItemUserAppData.selectedCostLibraryIdWithCostCenter.split('@')[0];
    const assemblies = this.allAssemblies.filter((assemblies) => assemblies.libraryId === libraryId);
    const searchData: AssemblyDto[] = assemblies.filter((x) => {
      if (x.description && x.code)
        return (
          x.description.toLowerCase().includes(searchText.toLowerCase()) ||
          x.code.toLowerCase().includes(searchText.toLowerCase())
        );
      else {
        return x.description
          ? x.description.toLowerCase().includes(searchText.toLowerCase())
          : x.code
          ? x.code.toLowerCase().includes(searchText.toLowerCase())
          : '';
      }
    });
    const wbsLeafNodes: { id: string; name: string; iconName: string }[] = [];

    if (searchData.length > 0) {
      const wbsType = this.wbsTypeLevels[this.wbsTypeLevels.length - 1].code;
      const workBreakDownIds: AddEstimateWbsItem[] = [];
      let wbsId: string;

      searchData.forEach((assemblyDto) => {
        wbsId = assemblyDto.workBreakDownIds[wbsType];
        const leafNode = this.flatWbses.find((item) => item.id === wbsId);
        if (workBreakDownIds.indexOf(leafNode) === -1) workBreakDownIds.push(leafNode);
      });

      if (workBreakDownIds.length > 0) {
        workBreakDownIds.forEach((x) => {
          if (x) {
            wbsLeafNodes.push({ id: x.id, name: x.code + ' - ' + x.name, iconName: 'false' });
            const items: AssemblyDto[] = searchData.filter((data) => data.workBreakDownIds[wbsType] === x.id);
            wbsLeafNodes.push(
              ...items.map((item) => {
                const result = {
                  id: item.id,
                  name:
                    (item.code == null ? '' : item.code) +
                    '\xa0\xa0\xa0\xa0\xa0' +
                    (item.description == null ? '' : item.description),
                  iconName: 'true',
                };
                return result;
              })
            );
          }
        });
      }
    }
    return wbsLeafNodes;
  }

  onKeyUp(event: KeyboardEvent) {
    const dropdownList = document.getElementsByClassName('dropdown-item useEllipses centerVertical item-height');
    if (event.key === KeyboardEventKey.Enter) {
      this.onSearch();
      this.dropdownIndex = -1;
      // let element = document.getElementById('searchTextInput');
      // if (element) element.focus();
    } else {
      if (event.key === KeyboardEventKey.ArrowDown) {
        for (let i = this.dropdownIndex + 1; i < dropdownList.length; i++) {
          if (!dropdownList[i].classList.contains('field-disabled') && !dropdownList[i].classList.contains('header')) {
            if (this.dropdownIndex < dropdownList.length) {
              const element = dropdownList[i] as HTMLElement;
              if (element) 
                element.focus();
              this.dropdownIndex = i;
              return;
            }
          }
        }
      } else if (event.key === KeyboardEventKey.ArrowUp) {
        for (let i = this.dropdownIndex - 1; i >= 0; i--) {
          if (!dropdownList[i].classList.contains('field-disabled') && !dropdownList[i].classList.contains('header')) {
            if (this.dropdownIndex >= 0) {
              const element = dropdownList[i] as HTMLElement;
              if (element) 
                element.focus();
              this.dropdownIndex = i;
              return;
            }
          }
        }
      }
    }
  }

  get searchButtonDisabled() {
    if (
      this.searchBox &&
      this.searchBox.searchTextLogic.value &&
      this.searchBox.searchTextLogic.value.length >= 3 &&
      this.searchBox.searchTextLogic.value.trim()
    ) {
      return false;
    } else if (!this.searchBox || !this.searchBox.searchTextLogic.value) {
      this.searchTextClear();
    }
    return true;
  }

  public noneWbsType(): WbsTypeDto {
    const noneWbs = new WbsTypeDto();
    noneWbs.id = Guid.create().toString();
    noneWbs.name = this.translation.translate('estimates.estimate.addEstimateItem.none');
    noneWbs.code = this.translation.translate('estimates.estimate.addEstimateItem.none');
    this.noneWbsId = noneWbs.id;
    return noneWbs;
  }

  deselectSelectedItem() {
    this.isSearchFieldOnFocus = true;
    this.selectedIndexes = [];
    this.selectedTakeoffItems = [];

    if (this.singleSelectFromItemsOnly) {
      this.takeoffList = [];
    }
  }

  searchTextClear() {
    if (this.searchBox && this.searchBox.searchTextLogic.value) {
      this.searchBox.searchTextLogic.setInitialValue('');
      this.searchedInputText = '';
      this.deselectSelectedItem();
    }
    this.source = [];
    this.showNoDataFound = false;
    this.wbsHeadingCode = '';
  }

  closeDropdown(event: FocusEvent) {
    if (
      event.relatedTarget == null ||
      (this.searchPanel && !this.searchPanel.nativeElement.contains(event.relatedTarget as HTMLElement))
    ) {
      const dropDown = document.getElementById('searchList');
      if (dropDown.classList.contains('show')) dropDown.classList.remove('show');
    }
    this.isSearchFieldOnFocus = false;
  }

  onSearchedTextChanged() {
    if (this.searchedInputText !== this.searchBox.searchTextLogic.value) {
      this.source = [];
      this.showNoDataFound = false;
    }
  }

  onEstimateBrowseItemChange(id: string) {
    this.searchTextClear();
    this.selectedBrowseItem = id;

    if (this.selectedEstimateWbsItem) {
      AddEstimateWbsItem.wbsItem.next(this.selectedEstimateWbsItem);
    }
    if (this.flatWbses.length <= 0) {
      this.selectedCostLibraryItemsOrAssemblies = [];
      this.filterCostLibraryItemsOrAssemblies();
    }
  }

  filterCostLibraryItemsOrAssemblies() {
    if (this.addEstimateItemUserAppData.selectedWbsTypeId === this.noneWbsId) {
      if (this.selectedBrowseItem === AddEstimateBrowseType.Item && this.costLibraryItems) {
        //filter unassigned cl items to show on none wbstype selection
        this.filterUnassignedCLOrAssemblyItems(this.costLibraryItems);
        this.costTypeIconsInUse = this.getIconInUseForSelectedItems();
      } else if (this.selectedBrowseItem === AddEstimateBrowseType.Assembly && this.allAssemblies) {
        const selectedAssemblies = this.allAssemblies.filter(
          (assemblies) => assemblies.libraryId === this.addEstimateItemUserAppData.selectedCostLibraryId
        );

        const costCenterId = this.getCostCenterIdFromLibraryId(
          this.addEstimateItemUserAppData.selectedCostLibraryIdWithCostCenter
        );
        const assemblyItems = selectedAssemblies.map((assemblyDto) =>
          AddEstimateTakeoffItem.createFromAssemblyDto(assemblyDto, costCenterId)
        );

        if (this.addEstimateItemUserAppData.selectedWbsTypeId === this.noneWbsId && assemblyItems.length > 0) {
          this.filterUnassignedCLOrAssemblyItems(assemblyItems);
        } else {
          this.selectedCostLibraryItemsOrAssemblies = assemblyItems;
        }
      }
    }
    if (
      this.wbsHierarchyDtos?.length === 1 &&
      this.wbsHierarchyDtos[0].id === this.noneWbsId &&
      this.selectedBrowseItem === AddEstimateBrowseType.Item
    ) {
      this.selectedCostLibraryItemsOrAssemblies = this.costLibraryItems;
      this.costTypeIconsInUse = this.getIconInUseForSelectedItems();
    }
  }

  filterUnassignedCLOrAssemblyItems(costOrAssemblyList: AddEstimateTakeoffItem[]) {
    const costLibrary = this.costLibraries.find(
      (cl) => cl.id === this.addEstimateItemUserAppData.selectedCostLibraryId
    );
    const systemWbsTypes = this.allWbsTypes.filter((wbs) => wbs.wbsTypeClient === WbsTypeClients.system);
    this.selectedCostLibraryItemsOrAssemblies = costOrAssemblyList.filter((item) => {
      return (
        Object.keys(item.workBreakDownIds).length === 0 ||
        Object.keys(item.workBreakDownIds).every((key) => item.workBreakDownIds[key].length === 0) ||
        Object.keys(item.workBreakDownIds).every((key) => {
          //filter system level WBS and check whether the CL has the wbs linked
          const wbsTypeItem = systemWbsTypes.find((wbs) => key === wbs.code);
          const parentWbs = systemWbsTypes
            .filter((i) => i.rootWorkBreakDownTypeId === wbsTypeItem.rootWorkBreakDownTypeId)
            .find((item) => costLibrary.workBreakdownTypeIds.indexOf(item.id) > -1);
          // also check whether wbstype has a valid wbs level assigned
          const selectedWbsDto = this.allWbsDtos.firstOrDefault((wbs) => wbs.id === item.workBreakDownIds[key]);
          return parentWbs && selectedWbsDto ? false : true;
        })
      );
    });
    this.costTypeIconsInUse = this.getIconInUseForSelectedItems();
  }
  /*
  getCostTypeInUseForSelectedWBS() {
    this.costTypesInUse = [];
    this.selectedCostLibraryItemsOrAssemblies.forEach(item => {
      Object.keys(item.costs).forEach(key => {
        if (this.costTypesInUse.findIndex(x => key.indexOf(x.name) >-1 ) === -1 && item.costs[key].costTypeId) {
          this.costTypesInUse.push(this.costTypeTemplate.firstOrDefault(item => key.indexOf(item.name) > -1));
        }
      });
    });
    this.costTypesInUse.sort((a, b) => {
      return FieldUtils.compareValues(a.order, b.order);
    });
  }
*/
  initializeCostTypeCodeToIcons(costTypes: CostTypeDto[]) {
    this.costTypeCodeToIcons = {};
    costTypes.forEach((ct) => (this.costTypeCodeToIcons[ct.code] = ct.iconName));
  }

  // this will assemble a list of iconNames.  The names will be in the order of the costTypes order.
  // If there are multiple cost types that use the same icon, there will not be multiple  entries for
  // that iconName.  The first costType that has that icon will be used as far as ordering is concerned.
  // so if we have cost types like:
  //
  // {name: "Field Labor", iconName: "user", order: 1},
  // {name: "Material", iconName: "box", order: 2},
  // {name: "Subcontractor", iconName: "hat", order: 3},
  // {name: "Office Labor", iconName: "user", order: 4},
  //
  // the expected array of icons will be ["user", "box", "hat"]
  //
  // and then when we display the icons for an item in the EstimateClItemRowComponent, if an item has
  // either Field Labor or Office Labor or both, then there will be a "user" icon in the
  // first position for that item.  I icon to represent that there is some sort of Labor involved.
  // If someday we allow users to specify the icons, they might choose two different icons for
  // the two kinds of labor.  In that case the code here and in EstimateClItemRowComponent should
  // work exactly as expected - different icons will cause two separate icon positions to become
  // avalailable to be displayed as the user would expect

  getIconInUseForSelectedItems(): string[] {
    const costCodes: string[] = [];

    this.selectedCostLibraryItemsOrAssemblies.forEach((item) => {
      if (item.costs !== undefined && item.costs !== null) {
        Object.keys(item.costs).forEach((costCode) => {
          const parts = CostType.decomposeCostKey(costCode);
  
          if (costCodes.indexOf(parts[0]) < 0) costCodes.push(parts[0]);
        });
      }
    });

    // OK, now costCodes is an array of unique codes like "OfficeLabor", "FieldLabor", "Material", etc.
    // we need to distil this down to just the icons in use by the items.  And the list of icons should be
    // odred according way the cost types are ordered
    const iconsUsed: string[] = [];
    const iconsOrder: string[] = this.allCostTypeDtos?.map((ct) => ct.iconName);

    this.allCostTypeDtos
      ?.filter((ct) => costCodes.indexOf(ct.code) >= 0)
      .forEach((ct) => {
        if (iconsUsed.indexOf(ct.iconName) < 0) 
            iconsUsed.push(ct.iconName);
      });
    let itemCode:string[] = []
    let itemFlag:boolean = true
    iconsUsed.sort((a, b) => iconsOrder.indexOf(a) - iconsOrder.indexOf(b));
    this.selectedCostLibraryItemsOrAssemblies.forEach((item) => {
      itemCode.push(item.code)
      itemFlag = false
    });
    if (!itemFlag) {
      this.maxCharItemsOrAssemblies = itemCode.reduce((a, b) => {
          return a.length > b.length ? a : b;
     });
     //calculation for itemcodewidth
     const width = 7.266
     this.itemCodeStyleWidth = width * this.maxCharItemsOrAssemblies.length + 15
     if ( this.itemCodeStyleWidth > 109)
        this.itemCodeStyleWidth = 109
    }
    return iconsUsed;
  }
}

enum AddEstimateBrowseType {
  Item = 'Item',
  Assembly = 'Assembly',
}

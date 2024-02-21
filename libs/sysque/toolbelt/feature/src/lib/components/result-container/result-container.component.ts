/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ChangeDetectorRef, Component, EventEmitter, Inject, OnDestroy, OnInit, Output } from '@angular/core';
import { Subscription } from 'rxjs';
import { CurateSearchVm } from '../../models/curate-search-vm';
import { ResultInformation } from '../../models/result-information';
import { IResultContainerFacade, RESULT_CONTAINER_FACADE_TOKEN } from '../../../../../../../sysque/toolbelt/data-access/src/lib/domain/facades-models/result-container-facade-interface';
import { GlobalConstants } from '../../constants/global-constants';
import { SysqueElectricalState } from '../../models/sysque-electrical-state';
import { ResultItemInformation } from '../../models/result-item-information';
import { AddToSystemReturnCodes } from '../../models/add-to-system-return-codes';
import { Item } from 'libs/sysque/toolbelt/data-access/src/lib/domain/item';
import { AlertType } from '../../../../../../shared/ui/src/lib/enums/alert-types';

@Component({
  selector: 'sysque-result-container',
  templateUrl: './result-container.component.html',
  styleUrls: ['./result-container.component.scss'],
})
export class ResultContainerComponent implements OnInit, OnDestroy {
  resultInformation: ResultInformation[] = [];
  resultInformationSub$: Subscription;
  treeViewResultInformationSub$: Subscription;
  lastCurateSearchQuery: CurateSearchVm;
  addFittingState = new SysqueElectricalState();
  selectedTab: string;
  warningMessage: string;
  alertType = AlertType.Warning;
  value = '0';
  visibility = false;
  item: Item = {
    description: '',
    id: '',
    isDefault: false,
    displayPosition: '',
    image: '',
    isEnabled: false,
    tooltipItems: [],
    name: '',
    fittingType: '',
    connectors: '',
    shape: '',
    lengthTooltip: '',
    manufacturer: '',
    sizeRange: '',
    serviceType: '',
    serviceColor: '',
    bendRadius: '',
    leadLength: '',
    angle: '',
    category: '',
    unit: '',
    spacing: '',
    distFromFittings: '',
    distFromCouplings: '',
    distFromBeam: '',
    diameter: '',
    depth: '',
    width: '',
    errorRodLength: '',
    errorHangerColor: '',
    rodDiameter: '',
    noOverride: false,
    itemType: '',
    isEditViewSettings: false,
    isHanger: '',
    isSysQueConnectOn: false,
    offSetType: '',
    bendType: ''
  };
  @Output() newAddFittingData = new EventEmitter();
  component: {};

  constructor(@Inject(RESULT_CONTAINER_FACADE_TOKEN) public resultContainerFacade: IResultContainerFacade, private cdr: ChangeDetectorRef) { }

  ngOnInit(): void {
    this.subscribeToLocalStorageUpdates();
    this.subscribeToLastCurateSearchQuery();
    this.subscribeToSelectorChanges();
    window.addEventListener('storage', this.handleStorageEvent.bind(this));
    this.resultContainerFacade.notifySelectorChange$.subscribe((data) => {
      this.selectedTab = data
      if (data === GlobalConstants.SELECTED_TAB_CURATE_SEARCH) {

        this.resultContainerFacade.selectCurateSearchResult().subscribe((data) => { this.resultInformation = data ?? [] });
      }
      if (data === GlobalConstants.SELECTED_TAB_TREE_VIEW) {

        this.resultInformation = [];
      }
    });
    this.addFittingState = this.resultContainerFacade.getAddFittingState();
  }

  ngOnDestroy(): void {
    if (this.resultInformationSub$) {
      this.resultInformationSub$.unsubscribe();
    }
    if (this.treeViewResultInformationSub$) {
      this.treeViewResultInformationSub$.unsubscribe();
    }
    window.removeEventListener('storage', this.handleStorageEvent.bind(this));
  }

  subscribeToLocalStorageUpdates() {
    this.resultContainerFacade.getLocalStorageUpdate().subscribe((key) => {
      switch (key) {
        case 'resultLength':
          this.handleResultLengthUpdate();
          break;
        case 'resultState':
          this.handleResultStateUpdate();
          break;
      }
    });
  }

  handleResultLengthUpdate() {
    const resultLength = this.resultContainerFacade.getLocalStorageItem('resultLength');
    this.value = resultLength;
    this.visibility = resultLength !== '100';
  }

  handleResultStateUpdate() {
    const state = this.resultContainerFacade.getLocalStorageItem('resultState');
    this.visibility = state === 'true';
  }

  subscribeToLastCurateSearchQuery() {
    this.resultContainerFacade.selectLastCurateSearchQuery().subscribe(
      (data) => (this.lastCurateSearchQuery = data)
    );
  }

  subscribeToSelectorChanges() {
    this.resultContainerFacade.notifySelectorChange$.subscribe(() => {
      this.resultContainerFacade.result$.subscribe(
        (data) => (this.resultInformation = data ?? [])
      );
    });
  }

  getNext() {
    this.resultContainerFacade.getNext(this.lastCurateSearchQuery, this.resultInformation.length);
  }

  itemClick(item: ResultInformation) {
    let isCustomContent: string = '';

    const itemInfo: ResultItemInformation = {
      NameResult: item.NameResult,
      ImagePath: item.Image,
      ImageResult: '',
      Path: item.Path,
      FittingId: item.FittingId,
      FittingIdNumber: item.FittingIdNumber
    }

    this.item.description = itemInfo.NameResult;
    this.item.id = itemInfo.FittingIdNumber;
    this.item.image = itemInfo.ImagePath;
    this.item.name = itemInfo.NameResult;

    this.addFittingState.categoryList.forEach(element => {
      if (element.tabName === this.addFittingState.selectedCategory) {
        isCustomContent = element.isCustomContent;
      }
    });

    this.resultContainerFacade.addToSystem(itemInfo, this.addFittingState.selectedSystem, this.addFittingState.selectedCategory, isCustomContent);
  }

  handleStorageEvent(event: StorageEvent): void {
    if (event.key != GlobalConstants.ADD_FITTING_INFO) {
      return;
    }

    if (event.newValue === '') {
      return;
    }
    let result = parseInt(JSON.parse(event.newValue));
    switch (result) {
      case AddToSystemReturnCodes.Success: {
        const itemAdedd: Item = {
          description: this.item.description,
          id: this.item.id,
          isDefault: false,
          displayPosition: '',
          image: this.item.image,
          isEnabled: false,
          tooltipItems: [],
          name: this.item.name,
          fittingType: '',
          connectors: '',
          shape: '',
          lengthTooltip: '',
          manufacturer: '',
          sizeRange: '',
          serviceType: '',
          serviceColor: '',
          bendRadius: '',
          leadLength: '',
          angle: '',
          category: '',
          unit: '',
          spacing: '',
          distFromFittings: '',
          distFromCouplings: '',
          distFromBeam: '',
          diameter: '',
          depth: '',
          width: '',
          errorRodLength: '',
          errorHangerColor: '',
          rodDiameter: '',
          noOverride: false,
          itemType: '',
          isEditViewSettings: false,
          isHanger: '',
          isSysQueConnectOn: false,
          offSetType: '',
          bendType: ''
        }
        this.addFittingState.fittingList.push(itemAdedd);
        this.resultContainerFacade.updateLocalStorage(GlobalConstants.ADD_FITTING_SYSTEM_STATE, this.addFittingState);
        break;
      }
      case AddToSystemReturnCodes.BackupFamily: {
        this.warningMessage = GlobalConstants.BACKUP_FAMILY;
        break;
      }
      case AddToSystemReturnCodes.NotMetricFamily: {
        this.warningMessage = GlobalConstants.NOT_METRIC_FAMILY;
        break;
      }
      case AddToSystemReturnCodes.NotImperialFamily: {
        this.warningMessage = GlobalConstants.NOT_IMPERIAL_FAMILY;
        break;
      }
      case AddToSystemReturnCodes.FileNotAvailable: {
        this.warningMessage = GlobalConstants.FILE_NOT_AVAILABLE;
        break;
      }
      case AddToSystemReturnCodes.InternetConnection: {
        this.warningMessage = GlobalConstants.INTERNET_CONNECTION;
        break;
      }
      case AddToSystemReturnCodes.AlreadyExist: {
        this.warningMessage = GlobalConstants.ALREADY_EXIST;
        break;
      }
      case AddToSystemReturnCodes.BuildingLayoutTab: {
        this.warningMessage = GlobalConstants.BUILDING_LAYOUT_TAB;
        break;
      }
      case AddToSystemReturnCodes.AccessoriesCustomContentTab: {
        this.warningMessage = GlobalConstants.ACCESORIES_CUSTOM_CONTENT_TAB;
        break;
      }
      case AddToSystemReturnCodes.AssembliesTab: {
        this.warningMessage = GlobalConstants.ASSEMBLIES_TAB;
        break;
      }
      case AddToSystemReturnCodes.CustomContentTab: {
        this.warningMessage = GlobalConstants.CUSTOM_CONTENT_TAB;
        break;
      }
      case AddToSystemReturnCodes.AccessoriesTab: {
        this.warningMessage = GlobalConstants.ACCESORIES_TAB;
        break;
      }
      case AddToSystemReturnCodes.ConduitFieldFabTab: {
        this.warningMessage = GlobalConstants.CONDUIT_FIELD_FAB_TAB;
        break;
      }
      case AddToSystemReturnCodes.LadderCableTrayTab: {
        this.warningMessage = GlobalConstants.LADDER_CABLE_TRAY_TAB;
        break;
      }
      case AddToSystemReturnCodes.ClearanceFittings: {
        this.warningMessage = GlobalConstants.CLEARANCE_FITTINGS;
        break;
      }
      case AddToSystemReturnCodes.ChannelCableTray: {
        this.warningMessage = GlobalConstants.CHANNEL_CABLE_TRAY;
        break;
      }
      case AddToSystemReturnCodes.WireMeshCableTray: {
        this.warningMessage = GlobalConstants.WIRE_MESH_CABLE_TRAY;
        break;
      }
      case AddToSystemReturnCodes.FamilyNotFound: {
        this.warningMessage = GlobalConstants.FAMILY_NOT_FOUND;
        break;
      }
      case AddToSystemReturnCodes.UpdatedFamilies: {
        this.warningMessage = GlobalConstants.UPDATED_FAMILIES;
        break;
      }
      case AddToSystemReturnCodes.Error: {
        this.warningMessage = GlobalConstants.ERROR;
        break;
      }
      case AddToSystemReturnCodes.WrongTab: {
        this.warningMessage = GlobalConstants.WRONG_TAB;
        break;
      }
      case AddToSystemReturnCodes.JunctionBox: {
        this.warningMessage = GlobalConstants.JUNCTION_BOX;
        break;
      }
    }
  }

  onDismissClick() {
    this.warningMessage = '';
  }

  showMoreBtn() {
    return this.selectedTab === GlobalConstants.SELECTED_TAB_CURATE_SEARCH;
  }
}
/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, Inject, OnDestroy, OnInit } from '@angular/core';
import { SysqueCheckBoxVM } from 'libs/sysque/shared/ui/src/lib/models/sysque-check-box-vm';
import { SysqueNumberBoxVM } from 'libs/sysque/shared/ui/src/lib/models/sysque-number-box-vm';
import { SysqueRadioButtonVM } from 'libs/sysque/shared/ui/src/lib/models/sysque-radio-button-vm';
import { ANNOTATION_SETTINGS_FACADE_TOKEN, IAnnotationSettingsFacade } from "../../../../../../../../../../data-access/src/lib/domain/facades-models/annotation-settings-facade-interface";
import { GlobalConstants } from "../../../../../../../constants/global-constants";
import { Annotation, DisplayUnit } from '../../../../../../../models/annotation-settings';
import { Subscription } from 'rxjs';

@Component({
  selector: 'conduit-settings-sysque-elevation-tag',
  templateUrl: './conduit-settings-elevation-tag.component.html',
  styleUrls: ['./conduit-settings-elevation-tag.component.scss'],
})
export class ConduitSettingsElevationTagComponent implements OnInit, OnDestroy {
  constructor(@Inject(ANNOTATION_SETTINGS_FACADE_TOKEN) private annotationSettingsFacade: IAnnotationSettingsFacade) { }

  elevationDataFromXml: Annotation;
  conduitSettingsElevationDataSelection: Annotation;
  getUnitSubscription: Subscription;
  selectedPathSubscription: Subscription;
  selectedFittingsPathSubscription: Subscription;

  //Placement initialization
  placementLabel: string = GlobalConstants.PLACEMENT_LABEL;
  placementPlaceholder: string = GlobalConstants.DEFAULT;
  placementSelectedValue: string = '';
  placementItems: string[] = [
    GlobalConstants.ABOVE,
    GlobalConstants.CENTER,
    GlobalConstants.BELOW
  ];

  //Offset initialization
  offsetLabel: string = GlobalConstants.OFFSET_LABEL;
  showOffsetSpinButtons: boolean = true;
  offsetItems: SysqueNumberBoxVM[] = [];

  //Occurrence initialization
  occurrenceLabel: string = GlobalConstants.OCCURRENCE_LABEL;
  occurrenceItems: SysqueRadioButtonVM[] = [];

  //Properties initialization
  propertiesLabel: string = GlobalConstants.PROPERTIES_LABEL;
  propertiesSelectedValue: string = '';
  propertiesItems: SysqueCheckBoxVM[] = [];

  //Ignore straights under initialization
  ignoreStraightsLabel: string = GlobalConstants.IGNORE_STRAIGHTS_LABEL;
  ignoreStraightsSpinButtons: boolean = true;
  ignoreStraightsItems: SysqueNumberBoxVM[] = [];

  //Location initialization
  locationLabel: string = GlobalConstants.ELEVATION_LOCATION_LABEL;
  locationPlaceholder: string = "C:\\ProgramData\\Building Data\\Support";
  locationPath: string = '';

  //Fitting Location initialization
  fittingLocationLabel: string = GlobalConstants.ELEVATION_FITTINGS_LOCATION_LABEL;
  fittingLocationPlaceholder: string = "C:\\ProgramData\\Building Data\\Support";
  fittingLocationPath: string = '';

  ngOnInit(): void {
    //retrieve data from xml file
    this.elevationDataFromXml = this.annotationSettingsFacade.getTagDataFromXmlByTabNameAndAnnotationName(GlobalConstants.CONDUIT_SETTINGS_TAB_NAME, GlobalConstants.ELEVATION_ANNOTATION_NAME);
    console.log('Elevation Tag Data', this.elevationDataFromXml);

    //retrieve selection data from local storage
    this.conduitSettingsElevationDataSelection = this.annotationSettingsFacade.getTagDataFromLocalStorageByTagName(GlobalConstants.CONDUIT_SETTINGS_ELEVATION_DATA_SELECTION_NAME);

    //if there is a selection data from local storage this means that it wasn't the first load for the annotation settings dialog 
    //and the user can have a previous selection and we don't want to lose this selection
    //and load it
    if (this.conduitSettingsElevationDataSelection !== null) {
      this.loadData(this.conduitSettingsElevationDataSelection);
    } else {
      //else load data from xml file
      this.loadData(this.elevationDataFromXml);

      //there wasn't a selection yet so we need to save the default selection to the local storage in order to set each property when the user start to make a selection
      this.annotationSettingsFacade.setDefaultSelectionToStorageByTabNameAndAnnotationName(this.elevationDataFromXml, GlobalConstants.CONDUIT_SETTINGS_TAB_NAME, GlobalConstants.ELEVATION_ANNOTATION_NAME,
        GlobalConstants.CONDUIT_SETTINGS_ELEVATION_DATA_SELECTION_NAME);
    }
  }

  loadData(data: Annotation) {

    //Placement value initialization from xml file
    this.placementSelectedValue = data.location;

    //Offset items initialization from xml file
    let unit = DisplayUnit.Metric;
    this.getUnitSubscription = this.annotationSettingsFacade.getDisplayUnitsFromStore().subscribe((data) => {
      unit = data;
    });

    this.offsetItems = [
      { label: GlobalConstants.X_OFFSET, value: parseInt(data.xOffset), isMetric: unit === DisplayUnit.Metric },
      { label: GlobalConstants.Y_OFFSET, value: parseInt(data.yOffset), isMetric: unit === DisplayUnit.Metric },
    ];

    //Occurrence items initialization from xml file
    this.occurrenceItems = [
      { label: GlobalConstants.AT_ELEVATION_CHANGE, isChecked: this.annotationSettingsFacade.getOccurrencePropertyByName(GlobalConstants.SIZE_CHANGE, data) },
      { label: GlobalConstants.UPON_SIZE_OR_DIRECTION_CHANGE, isChecked: this.annotationSettingsFacade.getOccurrencePropertyByName(GlobalConstants.DIRECTION, data) }
    ];

    //Properties items initialization from xml file
    this.propertiesItems = [
      { label: GlobalConstants.SHOW_LEADER, isChecked: this.annotationSettingsFacade.getPropertiesPropertyByName(GlobalConstants.SHOW_LEADER, data) },
      { label: GlobalConstants.HORIZONTAL_TEXT, isChecked: this.annotationSettingsFacade.getPropertiesPropertyByName(GlobalConstants.HORIZONTAL_TEXT, data) },
      { label: GlobalConstants.SHOW_BORDER, isChecked: this.annotationSettingsFacade.getPropertiesPropertyByName(GlobalConstants.SHOW_BORDER, data) },
    ];

    //Ignore straights under items initialization from xml file
    this.ignoreStraightsItems = [
      { label: '', value: parseInt(data.ignoreLength), isMetric: unit === DisplayUnit.Metric }
    ];

    //Location initialization from xml file
    this.locationPath = data.tagPath;

    //Fitting Location initialization from xml file
    this.fittingLocationPath = data.fittingTagPath;

    //load image and labels
    const tagsState = this.annotationSettingsFacade.getTagsStateFromStorageByTabName(GlobalConstants.CONDUIT_SETTINGS_TAB_NAME);
    this.annotationSettingsFacade.loadImageByTabAndState(GlobalConstants.CONDUIT_SETTINGS_TAB_NAME, tagsState, [data]);
  }

  onPlacementValueChanged(item: string) {
    this.annotationSettingsFacade.setPlacementValueToStorage(GlobalConstants.CONDUIT_SETTINGS_ELEVATION_DATA_SELECTION_NAME, item);
    //load image and labels
    const tagsState = this.annotationSettingsFacade.getTagsStateFromStorageByTabName(GlobalConstants.CONDUIT_SETTINGS_TAB_NAME);
    const selectionData = this.annotationSettingsFacade.getTagDataFromLocalStorageByTagName(GlobalConstants.CONDUIT_SETTINGS_ELEVATION_DATA_SELECTION_NAME);
    this.annotationSettingsFacade.loadImageByTabAndState(GlobalConstants.CONDUIT_SETTINGS_TAB_NAME, tagsState, [selectionData]);
  }

  onOffsetValueChanged(item: { label: string, value: number }) {
    this.annotationSettingsFacade.setOffsetValueToStorage(GlobalConstants.CONDUIT_SETTINGS_ELEVATION_DATA_SELECTION_NAME, item.label, item.value);
    //load image and labels
    const tagsState = this.annotationSettingsFacade.getTagsStateFromStorageByTabName(GlobalConstants.CONDUIT_SETTINGS_TAB_NAME);
    const selectionData = this.annotationSettingsFacade.getTagDataFromLocalStorageByTagName(GlobalConstants.CONDUIT_SETTINGS_ELEVATION_DATA_SELECTION_NAME);
    this.annotationSettingsFacade.loadImageByTabAndState(GlobalConstants.CONDUIT_SETTINGS_TAB_NAME, tagsState, [selectionData]);
  }

  onOccurrenceValueChanged(label: string) {
    this.propertiesSelectedValue = label;
    this.annotationSettingsFacade.setOccurrenceValueToStorage(GlobalConstants.CONDUIT_SETTINGS_ELEVATION_DATA_SELECTION_NAME, label);
    //load image and labels
    const tagsState = this.annotationSettingsFacade.getTagsStateFromStorageByTabName(GlobalConstants.CONDUIT_SETTINGS_TAB_NAME);
    const selectionData = this.annotationSettingsFacade.getTagDataFromLocalStorageByTagName(GlobalConstants.CONDUIT_SETTINGS_ELEVATION_DATA_SELECTION_NAME);
    this.annotationSettingsFacade.loadImageByTabAndState(GlobalConstants.CONDUIT_SETTINGS_TAB_NAME, tagsState, [selectionData]);
  }

  onPropertiesValueChanged(item: SysqueCheckBoxVM) {
    this.annotationSettingsFacade.setPropertiesValueToStorage(GlobalConstants.CONDUIT_SETTINGS_ELEVATION_DATA_SELECTION_NAME, item.label, item.isChecked);
  }

  onIgnoreStraightValueChanged(item: { label: string, value: number }) {
    this.annotationSettingsFacade.setIgnoreStraightsValueToStorage(GlobalConstants.CONDUIT_SETTINGS_ELEVATION_DATA_SELECTION_NAME, item.value);
  }

  onLocationValueChanged(item: string) {
    this.annotationSettingsFacade.setTagPathValueToStorage(GlobalConstants.CONDUIT_SETTINGS_ELEVATION_DATA_SELECTION_NAME, item);
  }

  onFittingsLocationValueChanged(item: string) {
    this.annotationSettingsFacade.setFittingTagPathValueToStorage(GlobalConstants.CONDUIT_SETTINGS_ELEVATION_DATA_SELECTION_NAME, item);
  }

  getTagLocationPath() {
    this.selectedPathSubscription = this.annotationSettingsFacade.getTagLocationPath().subscribe((data) => {
      this.locationPath = data;
    });
  }

  getFittingsTagLocationPath() {
    this.selectedFittingsPathSubscription = this.annotationSettingsFacade.getTagLocationPath().subscribe((data) => {
      this.fittingLocationPath = data;
    });
  }

  ngOnDestroy(): void {
    if (this.getUnitSubscription) {
      this.getUnitSubscription.unsubscribe();
    }
    if (this.selectedPathSubscription) {
      this.selectedPathSubscription.unsubscribe();
    }
    if (this.selectedFittingsPathSubscription) {
      this.selectedFittingsPathSubscription.unsubscribe();
    }
  }

}

/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, Inject, OnInit } from '@angular/core';
import { SysqueCheckBoxVM } from 'libs/sysque/shared/ui/src/lib/models/sysque-check-box-vm';
import { SysqueNumberBoxVM } from 'libs/sysque/shared/ui/src/lib/models/sysque-number-box-vm';
import { SysqueRadioButtonVM } from 'libs/sysque/shared/ui/src/lib/models/sysque-radio-button-vm';
import { ANNOTATION_SETTINGS_FACADE_TOKEN, IAnnotationSettingsFacade } from "../../../../../../../../../../data-access/src/lib/domain/facades-models/annotation-settings-facade-interface";
import { GlobalConstants } from "../../../../../../../constants/global-constants";
import { Annotation } from 'libs/sysque/toolbelt/feature/src/lib/models/annotation-settings';

@Component({
  selector: 'conduit-settings-sysque-elevation-tag',
  templateUrl: './conduit-settings-elevation-tag.component.html',
  styleUrls: ['./conduit-settings-elevation-tag.component.scss'],
})
export class ConduitSettingsElevationTagComponent implements OnInit {
  constructor(@Inject(ANNOTATION_SETTINGS_FACADE_TOKEN) private annotationSettingsFacade: IAnnotationSettingsFacade) { }

  elevationDataFromXml: Annotation;
  conduitSettingsElevationDataSelection: Annotation;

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

  //Fitting Location initialization
  fittingLocationLabel: string = GlobalConstants.ELEVATION_FITTINGS_LOCATION_LABEL;
  fittingLocationPlaceholder: string = "C:\\ProgramData\\Building Data\\Support";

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
       this.annotationSettingsFacade.setDefaultSelectionToStorageByTabNameAndAnnotationName(GlobalConstants.CONDUIT_SETTINGS_TAB_NAME, GlobalConstants.ELEVATION_ANNOTATION_NAME,
          GlobalConstants.CONDUIT_SETTINGS_ELEVATION_DATA_SELECTION_NAME);
     }
  }

  loadData(data: Annotation) {

    //Placement value initialization from xml file
    this.placementSelectedValue = data.location;

    //Offset items initialization from xml file
    this.offsetItems = [
      { label: GlobalConstants.X_OFFSET, value: parseInt(data.xOffset), isMetric: true },
      { label: GlobalConstants.Y_OFFSET, value: parseInt(data.yOffset), isMetric: true },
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
      { label: '', value: parseInt(data.ignoreLength), isMetric: false }
    ];

    //Location initialization from xml file
    this.locationPlaceholder = data.tagPath;

    //Fitting Location initialization from xml file
    this.fittingLocationPlaceholder = data.fittingTagPath;

  }

  onPlacementValueChanged(event: any) {
    this.annotationSettingsFacade.setPlacementValueToStorage(GlobalConstants.CONDUIT_SETTINGS_ELEVATION_DATA_SELECTION_NAME, event.value);
  }

  onOffsetValueChanged(event: { label: string, value: number }) {
    this.annotationSettingsFacade.setOffsetValueToStorage(GlobalConstants.CONDUIT_SETTINGS_ELEVATION_DATA_SELECTION_NAME, event.label, event.value);
  }

  onOccurrenceValueChanged(event: any) {
    this.propertiesSelectedValue = event.value;
    this.annotationSettingsFacade.setOccurrenceValueToStorage(GlobalConstants.CONDUIT_SETTINGS_ELEVATION_DATA_SELECTION_NAME, event.value);
  }

  onPropertiesValueChanged(event: { label: string, value: boolean }) {
    this.annotationSettingsFacade.setPropertiesValueToStorage(GlobalConstants.CONDUIT_SETTINGS_ELEVATION_DATA_SELECTION_NAME, event.label, event.value);
  }

  onIgnoreStraightValueChanged(event: { label: string, value: number }) {
    this.annotationSettingsFacade.setIgnoreStraightsValueToStorage(GlobalConstants.CONDUIT_SETTINGS_ELEVATION_DATA_SELECTION_NAME, event.value);
  }

  onLocationValueChanged(event: any) {
    this.annotationSettingsFacade.setTagPathValueToStorage(GlobalConstants.CONDUIT_SETTINGS_ELEVATION_DATA_SELECTION_NAME, event.value);
  }

  onFittingsLocationValueChanged(event: any) {
    this.annotationSettingsFacade.setFittingTagPathValueToStorage(GlobalConstants.CONDUIT_SETTINGS_ELEVATION_DATA_SELECTION_NAME, event.value);
  }
  
}

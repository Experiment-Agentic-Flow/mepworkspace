/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, Inject, OnInit } from '@angular/core';
import { SysqueCheckBoxVM } from 'libs/sysque/shared/ui/src/lib/models/sysque-check-box-vm';
import { ANNOTATION_SETTINGS_FACADE_TOKEN, IAnnotationSettingsFacade } from "../../../../../../../../../../data-access/src/lib/domain/facades-models/annotation-settings-facade-interface";
import { GlobalConstants } from "../../../../../../../constants/global-constants";
import { Annotation } from 'libs/sysque/toolbelt/feature/src/lib/models/annotation-settings';

@Component({
  selector: 'conduit-settings-sysque-item-number-tag',
  templateUrl: './conduit-settings-item-number-tag.component.html',
  styleUrls: ['./conduit-settings-item-number-tag.component.scss'],
})
export class ConduitSettingsItemNumberTagComponent implements OnInit { 
  constructor(@Inject(ANNOTATION_SETTINGS_FACADE_TOKEN) private annotationSettingsFacade: IAnnotationSettingsFacade) { }
  
  itemNumberDataFromXml: Annotation;
  conduitSettingsItemNumberDataSelection: Annotation;

  //Placement initialization
  placementLabel: string = GlobalConstants.PLACEMENT_LABEL;
  placementPlaceholder: string = GlobalConstants.DEFAULT;
  placementSelectedValue: string = "";
  placementItems: string[] = [
    GlobalConstants.ABOVE,
    GlobalConstants.CENTER,
    GlobalConstants.BELOW
  ];

  //Properties initialization
  propertiesLabel: string = GlobalConstants.PROPERTIES_LABEL;
  propertiesItems: SysqueCheckBoxVM[] = [];

  //Location initialization
  locationLabel: string = GlobalConstants.ITEM_NUMBER_LOCATION_LABEL;
  locationPlaceholder: string = "C:\\ProgramData\\Building Data\\Support";

  //Fitting location initialization
  fittingLocationLabel: string = GlobalConstants.ITEM_NUMBER_FITTINGS_LOCATION_LABEL;
  fittingLocationPlaceholder: string = "C:\\ProgramData\\Building Data\\Support";

  ngOnInit(): void {
    //retrieve data from xml file
    this.itemNumberDataFromXml = this.annotationSettingsFacade.getTagDataFromXmlByTabNameAndAnnotationName(GlobalConstants.CONDUIT_SETTINGS_TAB_NAME, GlobalConstants.ITEM_NUMBER_ANNOTATION_NAME);
    console.log('Item Number Tag Data', this.itemNumberDataFromXml);
   
     //retrieve selection data from local storage
   this.conduitSettingsItemNumberDataSelection = this.annotationSettingsFacade.getTagDataFromLocalStorageByTagName(GlobalConstants.CONDUIT_SETTINGS_ITEM_NUMBER_DATA_SELECTION_NAME);

   //if there is a selection data from local storage this means that it wasn't the first load for the annotation settings dialog 
   //and the user can have a previous selection and we don't want to lose this selection
   //and load it
   if (this.conduitSettingsItemNumberDataSelection !== null) {
     this.loadData(this.conduitSettingsItemNumberDataSelection);
   } else {
     //else load data from xml file
     this.loadData(this.itemNumberDataFromXml);

     //there wasn't a selection yet so we need to save the default selection to the local storage in order to set each property when the user start to make a selection
     this.annotationSettingsFacade.setDefaultSelectionToStorageByTabNameAndAnnotationName(GlobalConstants.CONDUIT_SETTINGS_TAB_NAME, GlobalConstants.ITEM_NUMBER_ANNOTATION_NAME,
        GlobalConstants.CONDUIT_SETTINGS_ITEM_NUMBER_DATA_SELECTION_NAME);
   }
  }

  loadData(data: Annotation) {

    //Placement value initialization from xml file
    this.placementSelectedValue = data.location;

    //Properties initialization from xml file
    this.propertiesItems = [
      { label: GlobalConstants.SHOW_LEADER, isChecked: this.annotationSettingsFacade.getPropertiesPropertyByName(GlobalConstants.SHOW_LEADER, data) },
      { label: GlobalConstants.HORIZONTAL_TEXT, isChecked: this.annotationSettingsFacade.getPropertiesPropertyByName(GlobalConstants.HORIZONTAL_TEXT, data) },
      { label: GlobalConstants.SHOW_BORDER, isChecked: this.annotationSettingsFacade.getPropertiesPropertyByName(GlobalConstants.SHOW_BORDER, data) },
    ];

   //Location initialization from xml file
   this.locationPlaceholder = data.tagPath;

   //Fitting Location initialization from xml file
   this.fittingLocationPlaceholder = data.fittingTagPath;

  }

  onPlacementValueChanged(event: any) {
    this.annotationSettingsFacade.setPlacementValueToStorage(GlobalConstants.CONDUIT_SETTINGS_ITEM_NUMBER_DATA_SELECTION_NAME, event.value);
  }

  onPropertiesValueChanged(event: { label: string, value: boolean }) {
    this.annotationSettingsFacade.setPropertiesValueToStorage(GlobalConstants.CONDUIT_SETTINGS_ITEM_NUMBER_DATA_SELECTION_NAME, event.label, event.value);
  }

  onLocationValueChanged(event: any) {
    this.annotationSettingsFacade.setTagPathValueToStorage(GlobalConstants.CONDUIT_SETTINGS_ITEM_NUMBER_DATA_SELECTION_NAME, event.value);
  }

  onFittingsLocationValueChanged(event: any) {
    this.annotationSettingsFacade.setFittingTagPathValueToStorage(GlobalConstants.CONDUIT_SETTINGS_ITEM_NUMBER_DATA_SELECTION_NAME, event.value);
  }
}

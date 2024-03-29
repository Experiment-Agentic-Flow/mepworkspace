/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, Inject, OnInit } from '@angular/core';
import { SysqueOptionLineVM } from 'libs/sysque/shared/ui/src/lib/models/sysque-option-line-vm';
import { CableTrayElevationTagComponent } from './tag-options/elevation-tag/cable-tray-elevation-tag.component';
import { CableTrayItemNumberTagComponent } from './tag-options/item-number-tag/cable-tray-item-number-tag.component';
import { CableTraySizeTagComponent } from './tag-options/size-tag/cable-tray-size-tag.component';
import { CableTraySpoolTagComponent } from './tag-options/spool-tag/cable-tray-spool-tag.component';
import { ANNOTATION_SETTINGS_FACADE_TOKEN, IAnnotationSettingsFacade } from "../../../../../../../../data-access/src/lib/domain/facades-models/annotation-settings-facade-interface";
import { Annotation, TagsState } from '../../../../../models/annotation-settings';
import { GlobalConstants } from '../../../../../constants/global-constants';

@Component({
  selector: 'sysque-cable-tray',
  templateUrl: './cable-tray.component.html',
  styleUrls: ['./cable-tray.component.scss'],
})
export class CableTrayComponent implements OnInit {

  constructor(@Inject(ANNOTATION_SETTINGS_FACADE_TOKEN) private annotationSettingsFacade: IAnnotationSettingsFacade) { }
  options: SysqueOptionLineVM[] = [];
  cableTrayItemsFromXml: Annotation[] = [];
  tagsState: TagsState;

  ngOnInit(): void {
    //retrieve data from xml file
    this.cableTrayItemsFromXml = this.annotationSettingsFacade.getCableTrayDataFromXml();

    const data: Annotation[] = [
      this.getSizeDataToLoad(),
      this.getElevationDataToLoad(),
      this.getItemNumberDataToLoad(),
      this.getSpoolDataToLoad(),
    ];

    //load data for each tag
    this.loadData(data);
  }

  getSizeDataToLoad(): Annotation {
       //retrieve data selections from local storage
       const cableTraySizeDataSelection = this.annotationSettingsFacade.getTagDataFromLocalStorageByTagName(GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME);
  
       if (cableTraySizeDataSelection !== null) {
         return cableTraySizeDataSelection;
       }
       //get data to load for each tag based on the selection
       const sizeDataFromXml = this.annotationSettingsFacade.getTagDataFromXmlByTabNameAndAnnotationName(GlobalConstants.CABLE_TRAY_TAB_NAME, GlobalConstants.SIZE_ANNOTATION_NAME)
       this.annotationSettingsFacade.setDefaultSelectionToStorageByTabNameAndAnnotationName(sizeDataFromXml, GlobalConstants.CABLE_TRAY_TAB_NAME, GlobalConstants.SIZE_ANNOTATION_NAME,
         GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME);
     
       return sizeDataFromXml;
  }

  getElevationDataToLoad(): Annotation {
    //retrieve data selections from local storage
    const cableTrayElevationDataSelection = this.annotationSettingsFacade.getTagDataFromLocalStorageByTagName(GlobalConstants.CABLE_TRAY_ELEVATION_DATA_SELECTION_NAME);
  
    if (cableTrayElevationDataSelection !== null) {
      return cableTrayElevationDataSelection;
    }
    //get data to load for each tag based on the selection
    const elevationDataFromXml = this.annotationSettingsFacade.getTagDataFromXmlByTabNameAndAnnotationName(GlobalConstants.CABLE_TRAY_TAB_NAME, GlobalConstants.ELEVATION_ANNOTATION_NAME);
    this.annotationSettingsFacade.setDefaultSelectionToStorageByTabNameAndAnnotationName(elevationDataFromXml, GlobalConstants.CABLE_TRAY_TAB_NAME, GlobalConstants.ELEVATION_ANNOTATION_NAME,
      GlobalConstants.CABLE_TRAY_ELEVATION_DATA_SELECTION_NAME);
  
    return elevationDataFromXml;
  }

  getItemNumberDataToLoad(): Annotation {
    //retrieve data selections from local storage
    const cableTrayItemNumberDataSelection = this.annotationSettingsFacade.getTagDataFromLocalStorageByTagName(GlobalConstants.CABLE_TRAY_ITEM_NUMBER_DATA_SELECTION_NAME);
  
    if (cableTrayItemNumberDataSelection !== null) {
      return cableTrayItemNumberDataSelection;
    }
    //get data to load for each tag based on the selection
    const itemNumberDataFromXml = this.annotationSettingsFacade.getTagDataFromXmlByTabNameAndAnnotationName(GlobalConstants.CABLE_TRAY_TAB_NAME, GlobalConstants.ITEM_NUMBER_ANNOTATION_NAME);
    this.annotationSettingsFacade.setDefaultSelectionToStorageByTabNameAndAnnotationName(itemNumberDataFromXml, GlobalConstants.CABLE_TRAY_TAB_NAME, GlobalConstants.ITEM_NUMBER_ANNOTATION_NAME,
      GlobalConstants.CABLE_TRAY_ITEM_NUMBER_DATA_SELECTION_NAME);
  
    return itemNumberDataFromXml;
  }

  getSpoolDataToLoad(): Annotation {
        //retrieve data selections from local storage
        const cableTraySpoolDataSelection = this.annotationSettingsFacade.getTagDataFromLocalStorageByTagName(GlobalConstants.CABLE_TRAY_SPOOL_DATA_SELECTION_NAME);
  
        if (cableTraySpoolDataSelection !== null) {
          return cableTraySpoolDataSelection;
        }
        //get data to load for each tag based on the selection
        const spoolDataFromXml = this.annotationSettingsFacade.getTagDataFromXmlByTabNameAndAnnotationName(GlobalConstants.CABLE_TRAY_TAB_NAME, GlobalConstants.SPOOL_ANNOTATION_NAME);
        this.annotationSettingsFacade.setDefaultSelectionToStorageByTabNameAndAnnotationName(spoolDataFromXml, GlobalConstants.CABLE_TRAY_TAB_NAME, GlobalConstants.SPOOL_ANNOTATION_NAME,
          GlobalConstants.CABLE_TRAY_SPOOL_DATA_SELECTION_NAME);
      
        return spoolDataFromXml;
  }

  loadData(data: Annotation[]) {
    //get active properties for each tag based on tag name (data can be from xml or from selections)
    this.tagsState = {
      sizeTag: this.annotationSettingsFacade.getActivePropertyByTagName(GlobalConstants.SIZE_TAG_NAME, data) ?? false,
      elevationTag: this.annotationSettingsFacade.getActivePropertyByTagName(GlobalConstants.ELEVATION_TAG_NAME, data) ?? false,
      itemNumberTag: this.annotationSettingsFacade.getActivePropertyByTagName(GlobalConstants.ITEM_NUMBER_TAG_NAME, data) ?? false,
      spoolTag: this.annotationSettingsFacade.getActivePropertyByTagName(GlobalConstants.SPOOL_TAG_NAME, data) ?? false
    };

    this.options = [{
      title: GlobalConstants.SIZE_TAG_NAME,
      content: CableTraySizeTagComponent,
      expanded: true,
      enabled: this.tagsState.sizeTag
    },
    {
      title: GlobalConstants.ELEVATION_TAG_NAME,
      content: CableTrayElevationTagComponent,
      expanded: false,
      enabled: this.tagsState.elevationTag
    },
    {
      title: GlobalConstants.ITEM_NUMBER_TAG_NAME,
      content: CableTrayItemNumberTagComponent,
      expanded: false,
      enabled: this.tagsState.itemNumberTag
    },
    {
      title: GlobalConstants.SPOOL_TAG_NAME,
      content: CableTraySpoolTagComponent,
      expanded: false,
      enabled: this.tagsState.spoolTag
    }
    ];

    //save the state of the tags in the local storage
    this.annotationSettingsFacade.updateStorage(GlobalConstants.CABLE_TRAY_TAGS_STATE, this.tagsState);

    this.annotationSettingsFacade.loadImageByTabAndState(GlobalConstants.CABLE_TRAY_TAB_NAME, this.tagsState, data);
  }

  onSwitchClicked(item: SysqueOptionLineVM) {
    const data: Annotation[] = [
      this.getSizeDataToLoad(),
      this.getElevationDataToLoad(),
      this.getItemNumberDataToLoad(),
      this.getSpoolDataToLoad(),
    ];
    switch (item.title) {
      case GlobalConstants.SIZE_TAG_NAME:
        this.tagsState.sizeTag = !item.enabled;
        //set Active state for the selected tag in the local storage
        this.annotationSettingsFacade.setActiveValueToLocalStorageByTabNameAndTagName(GlobalConstants.CABLE_TRAY_TAB_NAME,
          item.title, this.tagsState.sizeTag ? GlobalConstants.TRUE : GlobalConstants.FALSE);
        this.annotationSettingsFacade.loadImageByTabAndState(GlobalConstants.CABLE_TRAY_TAB_NAME, this.tagsState, data);
        break;
      case GlobalConstants.ELEVATION_TAG_NAME:
        this.tagsState.elevationTag = !item.enabled;
        //set Active state for the selected tag in the local storage
        this.annotationSettingsFacade.setActiveValueToLocalStorageByTabNameAndTagName(GlobalConstants.CABLE_TRAY_TAB_NAME,
          item.title, this.tagsState.elevationTag ? GlobalConstants.TRUE : GlobalConstants.FALSE);
        this.annotationSettingsFacade.loadImageByTabAndState(GlobalConstants.CABLE_TRAY_TAB_NAME, this.tagsState, data);
        break;
      case GlobalConstants.ITEM_NUMBER_TAG_NAME:
        this.tagsState.itemNumberTag = !item.enabled;
        //set Active state for the selected tag in the local storage
        this.annotationSettingsFacade.setActiveValueToLocalStorageByTabNameAndTagName(GlobalConstants.CABLE_TRAY_TAB_NAME,
          item.title, this.tagsState.itemNumberTag ? GlobalConstants.TRUE : GlobalConstants.FALSE);
        this.annotationSettingsFacade.loadImageByTabAndState(GlobalConstants.CABLE_TRAY_TAB_NAME, this.tagsState, data);
        break;
      case GlobalConstants.SPOOL_TAG_NAME:
        this.tagsState.spoolTag = !item.enabled;
        //set Active state for the selected tag in the local storage
        this.annotationSettingsFacade.setActiveValueToLocalStorageByTabNameAndTagName(GlobalConstants.CABLE_TRAY_TAB_NAME,
          item.title, this.tagsState.spoolTag ? GlobalConstants.TRUE : GlobalConstants.FALSE);
        this.annotationSettingsFacade.loadImageByTabAndState(GlobalConstants.CABLE_TRAY_TAB_NAME, this.tagsState, data);
        break;
      default:
        break;
    }

    //update the state of the tags in the local storage
    this.annotationSettingsFacade.updateStorage(GlobalConstants.CABLE_TRAY_TAGS_STATE, this.tagsState);
  }

}

/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, Inject, OnInit } from '@angular/core';
import { SysqueOptionLineVM } from 'libs/sysque/shared/ui/src/lib/models/sysque-option-line-vm';
import { ConduitSettingsElevationTagComponent } from './tag-options/elevation-tag/conduit-settings-elevation-tag.component';
import { ConduitSettingsItemNumberTagComponent } from './tag-options/item-number-tag/conduit-settings-item-number-tag.component';
import { ConduitSettingsSizeTagComponent } from './tag-options/size-tag/conduit-settings-size-tag.component';
import { ConduitSettingsSpoolTagComponent } from './tag-options/spool-tag/conduit-settings-spool-tag.component';
import { ANNOTATION_SETTINGS_FACADE_TOKEN, IAnnotationSettingsFacade } from "../../../../../../../../data-access/src/lib/domain/facades-models/annotation-settings-facade-interface";
import { Annotation, TagsState } from '../../../../../models/annotation-settings';
import { GlobalConstants } from '../../../../../constants/global-constants';

@Component({
  selector: 'sysque-conduit-settings',
  templateUrl: './conduit-settings.component.html',
  styleUrls: ['./conduit-settings.component.scss'],
})
export class ConduitSettingsComponent implements OnInit {

  constructor(@Inject(ANNOTATION_SETTINGS_FACADE_TOKEN) private annotationSettingsFacade: IAnnotationSettingsFacade) { }
  options: SysqueOptionLineVM[] = [];
  conduitSettingsItems: Annotation[] = [];
  tagsState: TagsState;

  ngOnInit(): void {
    //retrieve data from xml file
    this.conduitSettingsItems = this.annotationSettingsFacade.getConduitSettingsDataFromXml();
    console.log('Conduit Settings Items', this.conduitSettingsItems);

    //retrieve data selections from local storage
    const conduitSettingsSizeDataSelection = this.annotationSettingsFacade.getTagDataFromLocalStorageByTagName(GlobalConstants.CONDUIT_SETTINGS_SIZE_DATA_SELECTION_NAME);
    const conduitSettingsElevationDataSelection = this.annotationSettingsFacade.getTagDataFromLocalStorageByTagName(GlobalConstants.CONDUIT_SETTINGS_ELEVATION_DATA_SELECTION_NAME);
    const conduitSettingsItemNumberDataSelection = this.annotationSettingsFacade.getTagDataFromLocalStorageByTagName(GlobalConstants.CONDUIT_SETTINGS_ITEM_NUMBER_DATA_SELECTION_NAME);
    const conduitSettingsSpoolDataSelection = this.annotationSettingsFacade.getTagDataFromLocalStorageByTagName(GlobalConstants.CONDUIT_SETTINGS_SPOOL_DATA_SELECTION_NAME);

    //get data to load for each tag based on the selection
    const sizeDataToLoad = conduitSettingsSizeDataSelection === null ?
      this.annotationSettingsFacade.getTagDataFromXmlByTabNameAndAnnotationName(GlobalConstants.CONDUIT_SETTINGS_TAB_NAME, GlobalConstants.SIZE_ANNOTATION_NAME) :
      conduitSettingsSizeDataSelection;

    const elevationDataToLoad = conduitSettingsElevationDataSelection === null ?
      this.annotationSettingsFacade.getTagDataFromXmlByTabNameAndAnnotationName(GlobalConstants.CONDUIT_SETTINGS_TAB_NAME, GlobalConstants.ELEVATION_ANNOTATION_NAME) :
      conduitSettingsElevationDataSelection;

    const itemNumberDataToLoad = conduitSettingsItemNumberDataSelection === null ?
      this.annotationSettingsFacade.getTagDataFromXmlByTabNameAndAnnotationName(GlobalConstants.CONDUIT_SETTINGS_TAB_NAME, GlobalConstants.ITEM_NUMBER_ANNOTATION_NAME) :
      conduitSettingsItemNumberDataSelection;

    const spoolDataToLoad = conduitSettingsSpoolDataSelection === null ?
      this.annotationSettingsFacade.getTagDataFromXmlByTabNameAndAnnotationName(GlobalConstants.CONDUIT_SETTINGS_TAB_NAME, GlobalConstants.SPOOL_ANNOTATION_NAME) :
      conduitSettingsSpoolDataSelection;

    const data = [sizeDataToLoad, elevationDataToLoad, itemNumberDataToLoad, spoolDataToLoad];

    //load data for each tag
    this.loadData(data);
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
      content: ConduitSettingsSizeTagComponent,
      expended: true,
      enabled: this.tagsState.sizeTag
    },
    {
      title: GlobalConstants.ELEVATION_TAG_NAME,
      content: ConduitSettingsElevationTagComponent,
      expended: false,
      enabled: this.tagsState.elevationTag
    },
    {
      title: GlobalConstants.ITEM_NUMBER_TAG_NAME,
      content: ConduitSettingsItemNumberTagComponent,
      expended: false,
      enabled: this.tagsState.itemNumberTag
    },
    {
      title: GlobalConstants.SPOOL_TAG_NAME,
      content: ConduitSettingsSpoolTagComponent,
      expended: false,
      enabled: this.tagsState.spoolTag
    }
    ];
  }

  onSwitchClicked(event: any) {
    const item = event as SysqueOptionLineVM;
    switch (item.title) {
      case GlobalConstants.SIZE_TAG_NAME:
        this.tagsState.sizeTag = !item.enabled;
        //set Active state for the selected tag in the local storage
        this.annotationSettingsFacade.setActiveValueToLocalStorageByTabNameAndTagName(GlobalConstants.CONDUIT_SETTINGS_TAB_NAME,
          item.title, this.tagsState.sizeTag ? GlobalConstants.TRUE : GlobalConstants.FALSE);
        break;
      case GlobalConstants.ELEVATION_TAG_NAME:
        this.tagsState.elevationTag = !item.enabled;
        //set Active state for the selected tag in the local storage
        this.annotationSettingsFacade.setActiveValueToLocalStorageByTabNameAndTagName(GlobalConstants.CONDUIT_SETTINGS_TAB_NAME,
          item.title, this.tagsState.elevationTag ? GlobalConstants.TRUE : GlobalConstants.FALSE);
        break;
      case GlobalConstants.ITEM_NUMBER_TAG_NAME:
        this.tagsState.itemNumberTag = !item.enabled;
        //set Active state for the selected tag in the local storage
        this.annotationSettingsFacade.setActiveValueToLocalStorageByTabNameAndTagName(GlobalConstants.CONDUIT_SETTINGS_TAB_NAME,
          item.title, this.tagsState.itemNumberTag ? GlobalConstants.TRUE : GlobalConstants.FALSE);
        break;
      case GlobalConstants.SPOOL_TAG_NAME:
        this.tagsState.spoolTag = !item.enabled;
        //set Active state for the selected tag in the local storage
        this.annotationSettingsFacade.setActiveValueToLocalStorageByTabNameAndTagName(GlobalConstants.CONDUIT_SETTINGS_TAB_NAME,
          item.title, this.tagsState.spoolTag ? GlobalConstants.TRUE : GlobalConstants.FALSE);
        break;
      default:
        break;
    }

    //update the state of the tags in the local storage
    this.annotationSettingsFacade.updateStorage(GlobalConstants.CONDUIT_SETTINGS_TAGS_STATE, this.tagsState);
  }

  imageUrl = 'assets/img/TwoPointSaddleHandBend.png';
}

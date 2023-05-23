/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit } from '@angular/core';
import { ContentBrowserFacade } from '../+state/content-browser.facade';
import { ContentBrowserConfig, UserConfig } from '@hcworkspace/teklamep/shared/utils/user-config';
import { AptrinsicService } from '@hcworkspace/teklamep/shared/gainsight';
import { AptrinsicConstants } from '../gainsight/aptrinsic-constants';

@Component({
  selector: 'mep-selector',
  templateUrl: './selector.component.html',
  styleUrls: ['./selector.component.scss'],
})
export class SelectorComponent implements OnInit {
  hasPreviousSelection = false;

  constructor(
    private contentBrowserFacade: ContentBrowserFacade,
    private readonly aptrinsicService: AptrinsicService
  ) {}

  ngOnInit(): void {
    this.contentBrowserFacade.selectedFilterCategories$.subscribe((selectedFilterCategories) => {
      this.hasPreviousSelection = !this.hasPreviousSelection && selectedFilterCategories.length > 0;
    });
    const trimbleIdForEdit =
      UserConfig.getPortalConfig<ContentBrowserConfig>()?.trimbleIdForEdit ?? UserConfig.TrimbleIdForEdit;
    if (trimbleIdForEdit) {
      this.contentBrowserFacade.InitializeEditMode(trimbleIdForEdit);
      this.aptrinsicService.aptrinsicTrack(AptrinsicConstants.openedViaEditButton, {});
      return;
    }
    const preselectedProductType =
      UserConfig.getPortalConfig<ContentBrowserConfig>()?.preselectedProductType ?? UserConfig.PreselectedProductType;
    if (preselectedProductType) {
      this.contentBrowserFacade.LoadPreselectedProductType(preselectedProductType);
      this.aptrinsicService.aptrinsicTrack(AptrinsicConstants.openedViaSpecificCategoryButton, {});
      UserConfig.resetPreselectedProductType();
      return;
    }
    const PreselectedComponentGroup =
      UserConfig.getPortalConfig<ContentBrowserConfig>()?.preselectedComponentGroup ??
      UserConfig.PreselectedComponentGroup;
    if (PreselectedComponentGroup) {
      this.contentBrowserFacade.LoadPreselectedComponentGroup(PreselectedComponentGroup);
      this.aptrinsicService.aptrinsicTrack(AptrinsicConstants.openedViaComponentGroupButton, {});
      UserConfig.resetPreselectedComponentGroup();
      return;
    }

    if (!this.hasPreviousSelection) {
      this.contentBrowserFacade.loadManufacturersAndDisciplines();
    }
    this.aptrinsicService.aptrinsicTrack(AptrinsicConstants.openedViaCatalogButton, {});
  }
}

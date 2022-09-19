/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit } from '@angular/core';
import { ContentBrowserFacade } from '../+state/content-browser.facade';
import { UserConfig } from '@hcworkspace/teklamep/shared/utils/user-config';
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
    if (UserConfig.TrimbleIdForEdit) {
      this.contentBrowserFacade.InitializeEditMode(UserConfig.TrimbleIdForEdit);
      this.aptrinsicService.aptrinsicTrack(AptrinsicConstants.openedViaEditButton, {});
      return;
    }
    if (UserConfig.PreselectedProductType) {
      this.contentBrowserFacade.LoadPreselectedProductType(UserConfig.PreselectedProductType);
      this.aptrinsicService.aptrinsicTrack(AptrinsicConstants.openedViaSpecificCategoryButton, {});
      UserConfig.resetPreselectedProductType();
      return;
    }
    if (UserConfig.PreselectedComponentGroup) {
      this.contentBrowserFacade.LoadPreselectedComponentGroup(UserConfig.PreselectedComponentGroup);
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

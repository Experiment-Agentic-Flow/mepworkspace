/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { AptrinsicService } from '@hcworkspace/teklamep/shared/gainsight';
import { ContentBrowserFacade } from '../+state/content-browser.facade';
import { AptrinsicConstants } from '../gainsight/aptrinsic-constants';

@Component({
  selector: 'mep-navbar-selector',
  templateUrl: './navbar-selector.component.html',
  styleUrls: ['./navbar-selector.component.scss'],
})
export class NavbarSelectorComponent implements OnInit {
  @Input() breadcrumbs: Breadcrumb[] = [];
  @Output() selectedItem = new EventEmitter<number>();

  constructor(
    private aptrinsicService: AptrinsicService,
    private readonly contentBrowserFacade: ContentBrowserFacade
  ) {}

  ngOnInit(): void {}

  selectedIndex(index: number) {
    this.aptrinsicService.aptrinsicTrack(AptrinsicConstants.backByBreadcrumbs, {
      [AptrinsicConstants.option]: this.breadcrumbs[index].name,
    });
    this.contentBrowserFacade.displayWarning(undefined);
    this.selectedItem.emit(index);
  }
}

/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Breadcrumb } from '@hcworkspace/shared/legacy/ui';
import { AptrinsicService } from '@hcworkspace/teklamep/shared/gainsight';
import { AptrinsicConstants } from '../gainsight/aptrinsic-constants';

@Component({
  selector: 'mep-navbar-selector',
  templateUrl: './navbar-selector.component.html',
  styleUrls: ['./navbar-selector.component.scss'],
})
export class NavbarSelectorComponent implements OnInit {
  @Input() breadcrumbs: Breadcrumb[] = [];
  @Output() selectedItem = new EventEmitter<number>();

  constructor(private aptrinsicService: AptrinsicService) {}

  ngOnInit(): void {}

  selectedIndex(index: number) {
    this.aptrinsicService.aptrinsicTrack(AptrinsicConstants.backByBreadcrumbs, {
      [AptrinsicConstants.option]: this.breadcrumbs[index].name,
    });
    this.selectedItem.emit(index);
  }
}

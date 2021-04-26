/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, Input, OnInit } from '@angular/core';
import * as fromSharedState from '@hcworkspace/teklamep/shared/state';
import { select, Store } from '@ngrx/store';
@Component({
  selector: 'mep-navbar-details',
  templateUrl: './navbar-details.component.html',
  styleUrls: ['./navbar-details.component.scss'],
})
export class NavbarDetailsComponent implements OnInit {
  @Input() label: string;

  backButtonDisabled = false;

  constructor(private readonly errorStore: Store<fromSharedState.ErrorState>) {}

  ngOnInit(): void {
    this.setError();
  }

  /**
   * Sets error
   */
  private setError() {
    this.errorStore.pipe(select(fromSharedState.getError)).subscribe((error) => {
      if (error) {
        this.backButtonDisabled = true;
      }
    });
  }
}

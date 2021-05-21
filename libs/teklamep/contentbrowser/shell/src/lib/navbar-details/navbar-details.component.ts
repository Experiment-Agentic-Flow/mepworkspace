/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, Input, OnInit } from '@angular/core';
import * as fromSharedState from '@hcworkspace/teklamep/shared/state';
import * as fromStateActions from '../+state/content-browser.actions';
import { select, Store } from '@ngrx/store';
import { EntityState } from '../+state/content-browser.reducer';
import { Router } from '@angular/router';
@Component({
  selector: 'mep-navbar-details',
  templateUrl: './navbar-details.component.html',
  styleUrls: ['./navbar-details.component.scss'],
})
export class NavbarDetailsComponent implements OnInit {
  @Input() label: string;

  backButtonDisabled = false;

  constructor(
    private readonly errorStore: Store<fromSharedState.ErrorState>,
    private readonly entityStore: Store<EntityState>,
    private router: Router
  ) {}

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

  backButtonClick() {
    this.router.navigate(['/selector']);
    this.entityStore.dispatch(fromStateActions.changeSelectedEntity({ selectedEntity: {} }));
  }
}

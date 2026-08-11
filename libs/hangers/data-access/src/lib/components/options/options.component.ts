/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { select, Store } from '@ngrx/store';
import { UpdateDistanceFromFitting, UpdateEqualDistance } from '../../+state/hangers-initialize.actions';
import { HangersState } from '../../+state/hangers.reducer';
import { getDistributionPreferences } from '../../+state/hangers.selectors';

@Component({
  selector: 'mep-hangers-options',
  templateUrl: './options.component.html',
  styleUrls: ['./options.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class OptionsComponent implements OnInit {
  equalDistance: boolean;
  distanceFromFitting: string;
  constructor(private store: Store<HangersState>) {}

  ngOnInit() {
    this.setPreferences();
  }

  setPreferences() {
    this.store.pipe(select(getDistributionPreferences)).subscribe((value) => {
      this.equalDistance = value.equalDistances;
      this.distanceFromFitting = value.distanceFromFitting + ' mm';
    });
  }

  updateEqualDistance(event: any) {
    this.store.dispatch(UpdateEqualDistance({ useEqualDistance: event.value }));
  }

  updateDistanceFromFitting(event: any) {
    this.store.dispatch(UpdateDistanceFromFitting({ distance: parseFloat(event.value) }));
  }
}

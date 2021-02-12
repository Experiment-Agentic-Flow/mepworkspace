/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit } from '@angular/core';
import { Store } from '@ngrx/store';
import { HangersState } from '../../+state/hangers.reducer';
import { getValidSelection } from '../../+state/hangers.selectors';

@Component({
  selector: 'mep-hangers-footer',
  templateUrl: './footer.component.html',
  styleUrls: ['./footer.component.scss']
})
export class FooterComponent implements OnInit {
  placeButtonEnableState: boolean;
  placeButtonTextName: string;
  cancelButtonEnableState: boolean;
  cancelButtonTextName: string;

  constructor(protected store: Store<HangersState>) {}

  ngOnInit() {
    this.placeButtonTextName = 'Place';
    this.cancelButtonTextName = 'Cancel';
    this.cancelButtonEnableState = true;
    this.store.select(getValidSelection).subscribe((value: boolean) => {
      this.placeButtonEnableState = value;
    });

    this.store.select(getValidSelection).subscribe((value: boolean) => {
      this.placeButtonEnableState = value;
    });
  }

  placeMethod() {
    console.log('Placing hanger');
  }

  cancelMethod() {
    console.log('Cancel');
  }
}

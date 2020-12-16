/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit } from '@angular/core';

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

  constructor() {}

  ngOnInit() {
    this.placeButtonTextName = 'Place';
    this.placeButtonEnableState = true;
    this.cancelButtonTextName = 'Cancel';
    this.cancelButtonEnableState = true;
  }

  // placeMethod() {
  //   console.log('Placing hanger');
  // }

  // cancelMethod() {
  //   console.log('Cancel');
  // }

}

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
  constructor() {}

  ngOnInit() {}

  place() {
    console.log('Hanger placed');
  }

  cancel() {
    console.log('Cancel');
  }
}

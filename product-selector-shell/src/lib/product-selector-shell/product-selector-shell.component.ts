/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-product-selector-shell',
  templateUrl: './product-selector-shell.component.html',
  styleUrls: ['./product-selector-shell.component.scss']
})
export class ProductSelectorShellComponent implements OnInit {
  primaryButtonTextName = 'place';
  secondaryButtonTextName = 'cancel';

  constructor() {}

  ngOnInit() {}
}

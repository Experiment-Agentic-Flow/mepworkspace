/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit, ElementRef, ViewChild } from '@angular/core';

import { WebglViewer } from '@technology/webgl-viewer/dist/esnext/Viewer/WebglViewer';
import { TrimbimPlugin } from '@technology/webgl-viewer-plugin-trimbim/dist/esnext/TrimbimPlugin';

@Component({
  selector: 'app-product-details',
  templateUrl: './product-details.component.html',
  styleUrls: ['./product-details.component.scss']
})
export class ProductDetailsComponent implements OnInit {
  viewer: WebglViewer;
  constructor() {}

  ngOnInit() {}
}

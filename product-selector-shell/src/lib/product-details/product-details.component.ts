/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit, ElementRef, ViewChild } from '@angular/core';

// import { WebglViewer } from '@technology/webgl-viewer/dist/esnext/Viewer/WebglViewer';
// import { TrimbimPlugin } from '@technology/webgl-viewer-plugin-trimbim/dist/esnext/TrimbimPlugin';
// import { Observable } from 'rxjs';
// import { HttpClient } from '@angular/common/http';
import { Store, select } from '@ngrx/store';
import * as fromPSState from '../+state/ps-shell.reducer';
import { UserConfig } from '@contentselectorworkspacenew/shared/utils/user-config';
import {
  pumpCategory,
  Product,
  ControlType
} from '@contentselectorworkspacenew/ps/util';

// import { Matrix4, Vector3 } from 'three';
@Component({
  selector: 'app-product-details',
  templateUrl: './product-details.component.html',
  styleUrls: ['./product-details.component.scss']
})
export class ProductDetailsComponent implements OnInit {
  tabs = [{ name: 'image' }]; //  name: '3D' - removed image tab,
  showImage = true;
  entity: Product;
  isPumpSelector = false;
  controlTypeEnum: typeof ControlType = ControlType;

  ngOnInit(): void {
    this.isPumpSelector = UserConfig.category === pumpCategory;
    this.productsStore
      .pipe(select(fromPSState.getSelectedProduct))
      .subscribe(selectedProduct => {
        this.entity = selectedProduct;
      });
  }

  constructor(
    private readonly productsStore: Store<fromPSState.ProductsState>
  ) {}

  /**
   * Views image
   */
  viewImage(): void {
    this.showImage = true;
  }

  /**
   * View3s d
   */
  view3D(): void {
    this.showImage = false;
  }

  /**
   * Get Control Type
   */
  getControlType(controlType: ControlType): string {
    return this.controlTypeEnum[controlType];
  }
}

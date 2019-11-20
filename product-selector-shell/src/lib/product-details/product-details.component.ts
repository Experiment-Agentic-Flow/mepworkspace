/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit } from '@angular/core';
import { Store, select } from '@ngrx/store';

import * as fromPSState from '../+state/ps-shell.reducer';
import { UserConfig } from '@contentselectorworkspacenew/shared/utils/user-config';
import {
  pumpCategory,
  Product,
  ControlType,
  ConnectionType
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
  connectionTypeEnum: typeof ConnectionType = ConnectionType;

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
  ) { }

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

  /**
   * Get Connection Type
   */
  getConnectionType(connectionType: ConnectionType): string {
    return this.connectionTypeEnum[connectionType];
  }
}

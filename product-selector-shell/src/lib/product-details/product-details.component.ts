/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit } from '@angular/core';
import { Store, select } from '@ngrx/store';

import * as fromPSState from '../+state/ps-shell.reducer';
import { UserConfig } from '@contentselectorworkspacenew/shared/utils/user-config';
import {
  pumpBaseCategory,
  Product
} from '@contentselectorworkspacenew/ps/util';
import { nameof } from '@contentselectorworkspacenew/shared/utils/nameof';

// import { Matrix4, Vector3 } from 'three';
@Component({
  selector: 'app-product-details',
  templateUrl: './product-details.component.html',
  styleUrls: ['./product-details.component.scss']
})
export class ProductDetailsComponent implements OnInit {
  tabs = [{ name: 'image', disabled: false }, { name: '3D', disabled: false }];
  readonly index3D = 1;
  readonly indexImage = 0;
  // selectedIndex is index3D because we want on first startup to be 3D used.
  selectedIndex = this.index3D;
  defaultIndex = this.index3D;
  showImage = true;
  entity: Product;
  isPumpSelector = false;
  unknown = 'unknown';

  // Variable to determine which product properties are displayed for which product. Order in array determines appearance order.
  properties: {
    propertyName: string;
    productProperty: string;
    valveDisplayed: boolean;
    pumpDisplayed: boolean;
  }[][];

  ngOnInit(): void {
    this.properties = [
      [
        {
          propertyName: 'category',
          productProperty: nameof<Product>('category'),
          valveDisplayed: true,
          pumpDisplayed: true
        },
        {
          propertyName: 'manufacturer',
          productProperty: nameof<Product>('manufacturerName'),
          valveDisplayed: true,
          pumpDisplayed: true
        },
        {
          propertyName: 'specification',
          productProperty: nameof<Product>('specification'),
          valveDisplayed: true,
          pumpDisplayed: true
        },
        {
          propertyName: 'type',
          productProperty: nameof<Product>('type'),
          valveDisplayed: true,
          pumpDisplayed: true
        }
      ],
      [
        {
          propertyName: 'diameter',
          productProperty: nameof<Product>('diameter1DisplayingValue'),
          valveDisplayed: true,
          pumpDisplayed: false
        },
        {
          propertyName: 'incomingDiameter',
          productProperty: nameof<Product>('diameter1DisplayingValue'),
          valveDisplayed: false,
          pumpDisplayed: true
        },
        {
          propertyName: 'outgoingDiameter',
          productProperty: nameof<Product>('diameter2DisplayingValue'),
          valveDisplayed: false,
          pumpDisplayed: true
        },
        {
          propertyName: 'portToPort',
          productProperty: nameof<Product>('portToPortLengthDisplayingValue'),
          valveDisplayed: true,
          pumpDisplayed: true
        },
        {
          propertyName: 'connectionType',
          productProperty: nameof<Product>('connectionType'),
          valveDisplayed: true,
          pumpDisplayed: true
        },
        {
          propertyName: 'controlType',
          productProperty: nameof<Product>('controlType'),
          valveDisplayed: true,
          pumpDisplayed: false
        }
      ],
      [
        {
          propertyName: 'articleNumber',
          productProperty: nameof<Product>('articleNumber'),
          valveDisplayed: true,
          pumpDisplayed: true
        },
        {
          propertyName: 'gtin',
          productProperty: nameof<Product>('gtin'),
          valveDisplayed: true,
          pumpDisplayed: true
        },
        {
          propertyName: 'etim',
          productProperty: nameof<Product>('etim'),
          valveDisplayed: true,
          pumpDisplayed: true
        }
      ],
      [
        {
          propertyName: 'pressureStage',
          productProperty: nameof<Product>('pressureStage'),
          valveDisplayed: true,
          pumpDisplayed: true
        },
        {
          propertyName: 'nominalVolumeFlowRate',
          productProperty: nameof<Product>('nominalVolumeFlowRate'),
          valveDisplayed: false,
          pumpDisplayed: true
        },
        {
          propertyName: 'dischargeHeadAtNominalFlowRate',
          productProperty: nameof<Product>('dischargeHead'),
          valveDisplayed: false,
          pumpDisplayed: true
        },
        {
          propertyName: 'temperatureRange',
          productProperty: nameof<Product>('temperatureRange'),
          valveDisplayed: true,
          pumpDisplayed: true
        },
        {
          propertyName: 'mdpAt',
          productProperty: nameof<Product>('maximumPressureDifference'),
          valveDisplayed: true,
          pumpDisplayed: true
        },
        {
          propertyName: 'motorPower',
          productProperty: nameof<Product>('motorPower'),
          valveDisplayed: false,
          pumpDisplayed: true
        }
      ]
    ];
    this.isPumpSelector = UserConfig.Category === pumpBaseCategory;
    this.productsStore
      .pipe(select(fromPSState.getSelectedProduct))
      .subscribe(selectedProduct => {
        this.entity = selectedProduct;
        // if the product doesn't have a 3DPreview (trimbimUrl is unknown), we disabled the 3D tab
        this.tabs[this.index3D].disabled =
          this.entity !== null && this.entity.trimbimUrl === this.unknown
            ? true
            : false;
        this.tabs[this.index3D].disabled === true
          ? this.viewImage()
          : this.view3D();
        this.selectedIndex =
          this.entity === null
            ? this.defaultIndex
            : this.tabs[this.index3D].disabled === true
            ? this.indexImage
            : this.selectedIndex;
        this.selectedIndex === this.indexImage
          ? this.viewImage()
          : this.view3D();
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
   * Views 3D
   */
  view3D(): void {
    this.showImage = false;
  }

  /**
   * Selection change on tab panel
   */
  tabPanelSectionChanged(): void {
    if (this.tabs[this.index3D].disabled === false) {
      this.defaultIndex = this.selectedIndex;
    }
    this.selectedIndex === this.indexImage ? this.viewImage() : this.view3D();
  }
}

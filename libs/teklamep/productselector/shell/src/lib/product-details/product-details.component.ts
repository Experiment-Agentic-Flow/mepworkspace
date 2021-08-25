/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { Store, select } from '@ngrx/store';

import * as fromPSState from '../+state/productselector-shell.reducer';
import { UserConfig, OpenMode } from '@hcworkspace/teklamep/shared/utils/user-config';
import { Product } from '@hcworkspace/teklamep/productselector/util';
import { nameof } from '@hcworkspace/teklamep/shared/utils/nameof';

import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { take, map } from 'rxjs/operators';

// this is the short-term solution to use the 3D viewer
// after the new version is integrated (when the usage of npmrc is possible for developers)
// delete the following:
// the two packages that are imported locally
// from package(.lock).json: "ismobilejs": "^1.0.2", "lit-element": "^2.1.0", "three": "0.112.0"
// from tsconfig.json: "skipLibCheck": true
// webgl assets from angular.json
import { WebglViewer } from '@technology/webgl-viewer/dist/esnext/Viewer/WebglViewer';
import { TrimbimPlugin } from '@technology/webgl-viewer-plugin-trimbim/dist/esnext/TrimbimPlugin';

@Component({
  selector: 'hcworkspace-product-details',
  templateUrl: './product-details.component.html',
  styleUrls: ['./product-details.component.scss'],
})
export class ProductDetailsComponent implements OnInit {
  tabs = [
    { name: 'image', disabled: false },
    { name: '3D', disabled: false },
  ];
  private readonly index3D = 1;
  private readonly indexImage = 0;
  private readonly timeOutTime = 50;
  private readonly whiteColorHexaDecimal = '#FFFFFF';
  private readonly trimBimName = 'model.trb';
  private readonly blobType = 'blob';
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

  @ViewChild('viewerParent') viewerParent: ElementRef;
  viewer: WebglViewer;
  hideWebGlViewer = false;

  constructor(
    private readonly productsStore: Store<fromPSState.ProductsState>,
    private readonly httpClient: HttpClient
  ) {}

  ngOnInit(): void {
    this.instantiateWebGlViewer();
    this.properties = [
      [
        {
          propertyName: 'category',
          productProperty: nameof<Product>('category'),
          valveDisplayed: true,
          pumpDisplayed: true,
        },
        {
          propertyName: 'manufacturer',
          productProperty: nameof<Product>('manufacturerName'),
          valveDisplayed: true,
          pumpDisplayed: true,
        },
        {
          propertyName: 'specification',
          productProperty: nameof<Product>('specification'),
          valveDisplayed: true,
          pumpDisplayed: true,
        },
        {
          propertyName: 'type',
          productProperty: nameof<Product>('type'),
          valveDisplayed: true,
          pumpDisplayed: true,
        },
      ],
      [
        {
          propertyName: 'diameter',
          productProperty: nameof<Product>('diameter1DisplayingValue'),
          valveDisplayed: true,
          pumpDisplayed: false,
        },
        {
          propertyName: 'incomingDiameterPS',
          productProperty: nameof<Product>('diameter1DisplayingValue'),
          valveDisplayed: false,
          pumpDisplayed: true,
        },
        {
          propertyName: 'outgoingDiameterPS',
          productProperty: nameof<Product>('diameter2DisplayingValue'),
          valveDisplayed: false,
          pumpDisplayed: true,
        },
        {
          propertyName: 'portToPort',
          productProperty: nameof<Product>('portToPortLengthDisplayingValue'),
          valveDisplayed: true,
          pumpDisplayed: true,
        },
        {
          propertyName: 'connectionType',
          productProperty: nameof<Product>('connectionType'),
          valveDisplayed: true,
          pumpDisplayed: true,
        },
        {
          propertyName: 'controlType',
          productProperty: nameof<Product>('controlType'),
          valveDisplayed: true,
          pumpDisplayed: false,
        },
      ],
      [
        {
          propertyName: 'articleNumber',
          productProperty: nameof<Product>('articleNumber'),
          valveDisplayed: true,
          pumpDisplayed: true,
        },
        {
          propertyName: 'gtin',
          productProperty: nameof<Product>('gtin'),
          valveDisplayed: true,
          pumpDisplayed: true,
        },
        {
          propertyName: 'etim',
          productProperty: nameof<Product>('etim'),
          valveDisplayed: true,
          pumpDisplayed: true,
        },
      ],
      [
        {
          propertyName: 'pressureStage',
          productProperty: nameof<Product>('pressureStage'),
          valveDisplayed: true,
          pumpDisplayed: true,
        },
        {
          propertyName: 'nominalVolumeFlowRate',
          productProperty: nameof<Product>('nominalVolumeFlowRate'),
          valveDisplayed: false,
          pumpDisplayed: true,
        },
        {
          propertyName: 'dischargeHeadAtNominalFlowRate',
          productProperty: nameof<Product>('dischargeHead'),
          valveDisplayed: false,
          pumpDisplayed: true,
        },
        {
          propertyName: 'temperatureRange',
          productProperty: nameof<Product>('temperatureRange'),
          valveDisplayed: true,
          pumpDisplayed: true,
        },
        {
          propertyName: 'mdpAt',
          productProperty: nameof<Product>('maximumPressureDifference'),
          valveDisplayed: true,
          pumpDisplayed: true,
        },
        {
          propertyName: 'motorPower',
          productProperty: nameof<Product>('motorPower'),
          valveDisplayed: false,
          pumpDisplayed: true,
        },
      ],
    ];
    this.isPumpSelector = UserConfig.OpenMode === OpenMode.ForPumps;
    this.setEntityAndSelectTab();
  }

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
    this.hideWebGlViewer = this.selectedIndex === this.indexImage;
    this.toggleView();
  }

  /**
   * Toggles view
   */
  toggleView() {
    if (this.selectedIndex === this.indexImage) {
      this.viewImage();
    } else {
      this.view3D();
    }
  }

  /**
   * Sets entity and selects tab
   */
  private setEntityAndSelectTab() {
    this.productsStore.pipe(select(fromPSState.getSelectedProduct)).subscribe((selectedProduct) => {
      this.entity = selectedProduct;

      if (this.entity && this.entity.trimbimUrl !== this.unknown) {
        // if entity has a trimbim file, we make sure 3D tab is enabled
        this.tabs[this.index3D].disabled = false;
        // based on what tab was previously selected, we keep it selected for the new entity
        this.toggleView();
        this.unloadWebGlViewer();
        this.loadWebGlViewer();
      } else {
        if (!this.entity) {
          // if entity is null/ undefined (when no selection is made in the product list), we don't load the 3D viewer plugin yet
          this.unloadWebGlViewer();
          this.selectedIndex = this.defaultIndex;
          this.toggleView();
        } else {
          // if entity doesn't have a trimbim file, we disable the 3D tab
          this.tabs[this.index3D].disabled = true;
          this.selectedIndex = this.indexImage;
          this.viewImage();
        }
      }
    });
  }

  /**
   * Loads web gl viewer
   */
  private loadWebGlViewer() {
    if (this.entity.trimbimUrl === this.unknown) {
      return;
    }
    if (this.viewerParent && this.viewerParent.nativeElement) {
      // we take our trimbim file and load it into plugin
      this.viewerParent.nativeElement.appendChild(this.viewer);
    }
    this.getGeometryAsFile(this.entity.trimbimUrl)
      .pipe(take(1))
      .subscribe(async (file) => {
        await this.viewer.load(file, { fitToView: true });
      });
  }

  /**
   * Instantiates web gl viewer
   */
  private instantiateWebGlViewer() {
    // we disable console logs, when we make a new istance of plugin, as we don't want any logs from that package
    const consoleLog = console.log;
    console.log = () => {};
    const viewer = new WebglViewer({
      useWebgl2: false,
      background: this.whiteColorHexaDecimal,
    }).addPlugin(new TrimbimPlugin());

    // we enable consolelog once again
    console.log = consoleLog;

    this.viewer = viewer;
  }

  /**
   * Unloads web gl viewer
   */
  private unloadWebGlViewer() {
    // we make sure the viewer is still in the DOM
    if (
      this.viewerParent &&
      this.viewerParent.nativeElement.children &&
      this.viewerParent.nativeElement.children.length > 0
    ) {
      this.viewer.unload('model.trb').catch(() => {});
    }
  }

  /**
   * Gets geometry
   * @param url url
   * @returns geometry
   */
  private getGeometryAsFile(url: string): Observable<File> {
    return this.geoViewerBlob(url).pipe(map((trimBimBlob) => new File([trimBimBlob], this.trimBimName)));
  }

  /**
   * Geos viewer blob
   * @param trimBimUrl url
   * @returns viewer blob
   */
  private geoViewerBlob(trimBimUrl: string): Observable<Blob> {
    return this.httpClient.get(trimBimUrl, {
      responseType: this.blobType,
    });
  }
}

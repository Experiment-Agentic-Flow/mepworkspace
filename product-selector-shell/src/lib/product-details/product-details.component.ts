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
import { Product } from 'libs/ps/util/src/lib/models/product';
import { UserConfig } from 'libs/shared/utils/user-config/src/lib/user-config';
import { pumpDefaultCategory } from 'libs/ps/util/src/lib/util-data';
// import { Matrix4, Vector3 } from 'three';
@Component({
  selector: 'app-product-details',
  templateUrl: './product-details.component.html',
  styleUrls: ['./product-details.component.scss']
})
export class ProductDetailsComponent implements OnInit {
  tabs = [{ name: 'image' }, { name: '3D' }];
  showImage = true;
  entity: Product;
  isPumpSelector = false;

  ngOnInit(): void {
    this.isPumpSelector = UserConfig.category === pumpDefaultCategory;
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

  // viewer: WebglViewer;
  // @ViewChild('viewerParent', { static: false }) viewerParent: ElementRef;
  // async ngOnInit() {
  //   // this.viewerParent.nativeElement.appendChild(viewer);
  //   const trimBimBlob = await this.geoViewerBlob(
  //     'https://topaz-stg.mepdevops.com/v1.0/binaries/a76c3a92-2ede-481b-854f-4c8624072721/ModelGeometryTrimBim'
  //   );
  //   const file = new File([trimBimBlob], 'model.trb');
  //   // make sure that the previous model is unloaded
  //   // const path =
  //   //   'https://topaz-stg.mepdevops.com/v1.0/binaries/a76c3a92-2ede-481b-854f-4c8624072721/ModelGeometryTrimBim';
  //   const viewer = new WebglViewer().addPlugin(new TrimbimPlugin());
  //   document.body.appendChild(viewer);
  //   (async () => {
  //     viewer.tools.selection.name.enabled = false;
  //     viewer.tools.fly.name.enabled = false;
  //     viewer.tools.pan.name.enabled = false;
  //     viewer.tools.orbit.name.useWorldCenter = true;
  //     viewer.tools.zoom.name.useWorldCenter = true;
  //     viewer.settings.animationTime = 0;

  //     await viewer.load(file, { fitToView: false });
  //     const model = viewer.load(file);

  //     const rotMat = new Matrix4();
  //     const boundingBox = await viewer.getBoundingBox('model.trb');
  //     const posMat = new Matrix4().setPosition(
  //       boundingBox.getCenter(new Vector3()).negate()
  //     );
  //     model.transform(posMat);
  //     await viewer.fitToView();

  //     const step = (timestamp: number) => {
  //       rotMat.makeRotationZ(timestamp * 0.0002);
  //       model.transform(rotMat.multiply(posMat));
  //       requestAnimationFrame(step);
  //     };
  //     requestAnimationFrame(step);
  //   })();
}

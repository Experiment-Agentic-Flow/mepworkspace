/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, ElementRef, EventEmitter, Input, OnInit, Output, PipeTransform, ViewChild } from '@angular/core';
import { DetailProperty } from '@hcworkspace/teklamep/shared/entity-details';
import { HttpClient } from '@angular/common/http';

// this is the short-term solution to use the 3D viewer
// after the new version is integrated (when the usage of npmrc is possible for developers)
// delete the following:
// the two packages that are imported locally
// from package(.lock).json: "ismobilejs": "^1.0.2", "lit-element": "^2.1.0", "three": "0.112.0"
// from tsconfig.json: "skipLibCheck": true
// web3D assets from angular.json
import { Fly, Orbit, Pan, QualityPreset, Quaternion, SelectionTool, Web3DViewer, Zoom } from '@technology/web3d';
import { TrimbimPlugin } from '@technology/web3d-plugin-trimbim';
import { Color } from 'three/src/math/Color';

@Component({
  selector: 'mep-entity-details',
  templateUrl: './entity-details.component.html',
  styleUrls: ['./entity-details.component.scss'],
})
export class EntityDetailsComponent implements OnInit {
  @Input() customPipe: PipeTransform;
  @Input() noSelectionText: string;
  @Input() label: string;
  @Input() set trimbimAndImage(value: { trimbimUrl: string; image: string }) {
    this._entity.trimbimUrl = value.trimbimUrl;
    this._entity.image = value.image;
    this.setEntityAndSelectTab();
  }
  @Input() set propertiesToShow(value: DetailProperty[]) {
    this.properties = [value];
  }
  @Input() set entity(value: any) {
    this._entity = value;
    this.tabs[this.index3D].disabled = true;
    this.tabs[this.indexImage].disabled = true;
    this.unloadWeb3DViewer();
  }
  @Output() switchTo3dAdditionalAction = new EventEmitter<any>();
  @Output() switchToImageAdditionalAction = new EventEmitter<any>();

  get entity() {
    return this._entity;
  }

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
  private readonly unknown = 'Unknown';
  // selectedIndex is index3D because we want on first startup to be 3D used.
  selectedIndex = this.index3D;
  defaultIndex = this.index3D;
  showImage = true;

  // Variable to determine which product properties are displayed. Order in array determines appearance order.
  properties: DetailProperty[][];

  private _entity: any;

  @ViewChild('viewerParent') viewerParent: ElementRef;
  viewer: Web3DViewer;
  hideWeb3DViewer = false;

  //Default quaternion for the camera angle
  cameraRotation = new Quaternion(0.55, 0.228, 0.307, 0.742);

  constructor(private readonly httpClient: HttpClient) {}

  ngOnInit(): void {
    this.instantiateWeb3DViewer();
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
    this.hideWeb3DViewer = this.selectedIndex === this.indexImage;
    this.toggleView();
    this.emitTabSelectionChangeEvent();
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
   * Emits the event on tab panel change
   */
  emitTabSelectionChangeEvent() {
    if (this.selectedIndex === this.indexImage) {
      this.switchToImageAdditionalAction.emit();
    } else {
      this.switchTo3dAdditionalAction.emit();
    }
  }

  /**
   * Focus camera to the default position
   */
  focusCamera() {
    this.viewer.camera.quaternion = this.cameraRotation;
    this.viewer.camera.fitToView();
  }

  /**
   * Sets entity and selects tab
   */
  private setEntityAndSelectTab() {
    if (this._entity && this._entity.trimbimUrl && this._entity.trimbimUrl !== this.unknown) {
      // if entity has a trimbim file, we make sure 3D tab is enabled
      this.tabs[this.index3D].disabled = false;
      // based on what tab was previously selected, we keep it selected for the new entity
      this.toggleView();
      this.unloadWeb3DViewer();
      this.loadWeb3DViewer();
      this.checkAvailableIndex();
    } else {
      if (!this._entity) {
        // if entity is null/ undefined (when no selection is made in the product list), we don't load the 3D viewer plugin yet
        this.unloadWeb3DViewer();
        this.selectedIndex = this.defaultIndex;
        this.toggleView();
      } else {
        // if entity doesn't have a trimbim file, we disable the 3D tab
        this.tabs[this.index3D].disabled = true;
        this.selectedIndex = this.indexImage;
        this.viewImage();
      }
    }
    if (this._entity && this._entity.image && this._entity.image !== this.unknown) {
      this.tabs[this.indexImage].disabled = false;
    } else {
      this.tabs[this.indexImage].disabled = true;
    }
  }

  /**
   * Changing selected index only if the value for the current one is undefined or unknown
   */
  private checkAvailableIndex() {
    const properties = ['image', 'trimbimUrl'];
    if (!this.entity[properties[this.selectedIndex]] || this.entity[properties[this.selectedIndex]] === 'unknown') {
      this.selectedIndex = this.selectedIndex ? 0 : 1;
    }
  }

  /**
   * Loads web 3D viewer
   */
  private loadWeb3DViewer() {
    if (this._entity.trimbimUrl === this.unknown) {
      return;
    }
    if (this.viewerParent && this.viewerParent.nativeElement) {
      // we take our trimbim file and load it into plugin
      this.viewerParent.nativeElement.appendChild(this.viewer);
    }
    this.getGeometryAsFile(this._entity.trimbimUrl).then(async (file) => {
      await this.viewer.load(file, { fitToView: true });
    });
  }

  /**
   * Instantiates web 3D viewer
   */
  private instantiateWeb3DViewer() {
    const settings = {
      background: {
        topColor: new Color(0xffeeeeee),
        bottomColor: new Color(0xffeeeeee),
      },
      staticRootUrl: 'web3d/',
      animationTime: 0,
    };
    const viewer = new Web3DViewer(settings);

    viewer.tools.get(SelectionTool).enabled = false;
    viewer.tools.get(Fly).enabled = false;
    viewer.tools.get(Pan).enabled = false;
    viewer.tools.get(Orbit).useWorldCenter = true;
    viewer.tools.get(Zoom).useWorldCenter = true;
    viewer.applyQualityPreset(QualityPreset.HighQuality);

    viewer.addPlugin(new TrimbimPlugin({ workerUrl: '/dist/workers/' }));

    this.viewer = viewer;
  }

  /**
   * Unloads web 3D viewer
   */
  private unloadWeb3DViewer() {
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
  private getGeometryAsFile(url: string): Promise<File> {
    return this.geoViewerBlob(url).then((trimBimBlob) => new File([trimBimBlob], this.trimBimName));
  }

  /**
   * Gets viewer blob
   * @param trimBimUrl url
   * @returns viewer blob
   */
  private geoViewerBlob(trimBimUrl: string): Promise<Blob> {
    return fetch(trimBimUrl).then((response) => response.blob());
  }
}

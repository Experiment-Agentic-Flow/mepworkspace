/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { Store, select } from '@ngrx/store';
import { TrimbimPlugin } from '@technology/web3d-plugin-trimbim';
import { Fly, Orbit, Pan, QualityPreset, SelectionTool, Web3DViewer, Matrix4, Zoom, Color, Quaternion } from '@technology/web3d';
import { NodeSolution, Transform } from '../util/element-model';
import * as fromQCState from '../+state/quick-connector-shell.reducer';

@Component({
  selector: 'hcworkspace-solution-details',
  templateUrl: './solution-details.component.html',
  styleUrls: ['./solution-details.component.scss'],
})
export class SolutionDetailsComponent implements OnInit {
  selectedSolutionLabel = 'selectedSolution';
  selectSolutionLabel = 'selectSolution';
  trbExtension = '.trb';
  isSelectedSolution = false;

  //Default quaternion for the camera angle
  cameraRotation = new Quaternion(0.55, 0.228, 0.307, 0.742);

  selectedSolution: NodeSolution;
  deserializedSolution: any;

  private readonly unknown = 'Unknown';

  @ViewChild('viewerParent') viewerParent: ElementRef;
  viewer: Web3DViewer;

  constructor(private readonly solutionStore: Store<fromQCState.SolutionsState>) { }

  ngOnInit(): void {
    this.solutionStore.pipe(select(fromQCState.getSelectedSolution)).subscribe((selectedSolution: NodeSolution) => {
      this.selectedSolution = selectedSolution;
      this.isSelectedSolution = this.selectedSolution ? true : false;
      this.setViewer();
    });

    this.instantiateWeb3DViewer();
  }

  /**
   * Sets entity and selects tab
   */
  setViewer() {
    if (this.selectedSolution != null) {
      this.unloadWeb3DViewer();
      if (this.selectedSolution.uniqueArticleData != null) {
        this.loadWeb3DViewer();
      }
    } else {
      this.unloadWeb3DViewer();
    }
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
      this.viewer.getModels().forEach((trb) => {
        this.viewer.unload(trb.modelId).catch(() => { });
      });
    }
  }

  /**
   * Loads web 3D viewer
   */
  public loadWeb3DViewer() {
    if (this.selectedSolution.uniqueArticleData[0].trimbnail === this.unknown) {
      return;
    }

    if (this.viewerParent && this.viewerParent.nativeElement) {
      this.viewerParent.nativeElement.appendChild(this.viewer);
    }

    this.deserializedSolution = JSON.parse(this.selectedSolution.nodeSolutionJson);
    if (this.deserializedSolution != null) {
      this.deserializedSolution.elements.forEach((element) => {
        this.selectedSolution.uniqueArticleData.forEach((articleData) => {
          if (element.propertySet.trimbleId == articleData.trimbleId) {
            if (this.selectedSolution.uniqueArticleData.length == 1) {
              //Load without matrix transform
              this.getGeometryAsFile(articleData.trimbnail, element.id + this.trbExtension).then(async (file) => {
                this.viewer.load(file, { fitToView: true });
              });
            } else {
              var matrixTransform = this.convertVector3AxisToMatrix4(element.propertySet.transform);
              if (matrixTransform != null) {
                this.getGeometryAsFile(articleData.trimbnail, element.id + this.trbExtension).then(async (file) => {
                  this.viewer.load(file, { transform: matrixTransform });

                  //Focus camera after loading the model
                  this.focusCamera();
                });
              }
            }
          }
        });
      });
    }
  }

  private focusCamera() {
    this.viewer.camera.quaternion = this.cameraRotation;
    this.viewer.camera.fitToView();
  }

  /**
   * Instantiates web 3d viewer
   */
  private instantiateWeb3DViewer() {
    // we disable console logs, when we make a new istance of plugin, as we don't want any logs from that package
    const consoleLog = console.log;
    console.log = () => { };

    const settings = {
      background: {
        topColor: new Color(0xffffffff),
        bottomColor: new Color(0xffffffff),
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

    //Descrese the fov in order to fit in the view the bigger components
    viewer.camera.fieldOfView = 40;

    viewer.addPlugin(new TrimbimPlugin({ workerUrl: '/dist/workers/' }));

    // we enable consolelog once again
    console.log = consoleLog;

    this.viewer = viewer;
  }

  /**
   * Gets geometry
   * @param url url
   * @returns geometry
   */
  private getGeometryAsFile(url: string, fileName: string): Promise<File> {
    return this.geoViewerBlob(url).then((trimBimBlob) => new File([trimBimBlob], fileName));
  }

  /**
   * Gets viewer blob
   * @param trimBimUrl url
   * @returns viewer blob
   */
  private geoViewerBlob(trimBimUrl: string): Promise<Blob> {
    return fetch(trimBimUrl).then((response) => response.blob());
  }

  public convertVector3AxisToMatrix4(transform: Transform): Matrix4 {
    if (transform == null) {
      return null;
    }

    //Convert from mm (Tekla) to meters (Web3D)
    transform.Origin.X /= 1000;
    transform.Origin.Y /= 1000;
    transform.Origin.Z /= 1000;

    var matrix4 = new Matrix4();
    matrix4.set(
      transform.AxisX.X, transform.AxisY.X, transform.AxisZ.X, transform.Origin.X,
      transform.AxisX.Y, transform.AxisY.Y, transform.AxisZ.Y, transform.Origin.Y,
      transform.AxisX.Z, transform.AxisY.Z, transform.AxisZ.Z, transform.Origin.Z,
      0,      0,      0,      1);
    return matrix4;
  }
}

/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Store, select } from '@ngrx/store';
import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { Fly, Orbit, Pan, QualityPreset, SelectionTool, Web3DViewer, Zoom } from '@technology/web3d';
import { TrimbimPlugin } from '@technology/web3d-plugin-trimbim';
import { Color } from 'three/src/math/Color';

import { NodeSolution } from '../util/element-model';
import * as fromQCState from '../+state/quick-connector-shell.reducer';

@Component({
  selector: 'hcworkspace-solution-details',
  templateUrl: './solution-details.component.html',
  styleUrls: ['./solution-details.component.scss'],
})
export class SolutionDetailsComponent implements OnInit {
  selectedSolutionLabel = 'selectedSolution';
  selectSolutionLabel = 'selectSolution';
  selectedSolution: NodeSolution;

  private loadedTrmbs: string[] = [];

  private readonly unknown = 'Unknown';

  @ViewChild('viewerParent') viewerParent: ElementRef;
  viewer: Web3DViewer;

  constructor(private readonly solutionStore: Store<fromQCState.SolutionsState>) {}

  ngOnInit(): void {
    this.solutionStore.pipe(select(fromQCState.getSelectedSolution)).subscribe((selectedSolution: NodeSolution) => {
      this.selectedSolution = selectedSolution;
      this.setViewer();
    });

    this.instantiateWeb3DViewer();
  }

  /**
   * Sets entity and selects tab
   */
  private setViewer() {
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
      this.loadedTrmbs.forEach((trb) => {
        this.viewer.unload(trb).catch(() => {});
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
      // we take our trimbim file and load it into plugin
      this.viewerParent.nativeElement.appendChild(this.viewer);
    }
    this.selectedSolution.uniqueArticleData.forEach((articleData) => {
      this.getGeometryAsFile(articleData.trimbnail, articleData.trimbleId + '.trb').then(async (file) => {
        await this.viewer.load(file, { fitToView: true });
        await this.loadedTrmbs.push(articleData.trimbleId + '.trb');
      });
    });
  }

  /**
   * Instantiates web 3D viewer
   */
  private instantiateWeb3DViewer() {
    // we disable console logs, when we make a new istance of plugin, as we don't want any logs from that package
    const consoleLog = console.log;
    console.log = () => {};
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
}

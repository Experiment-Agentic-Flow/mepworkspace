/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { Store, select } from '@ngrx/store';

import { WebglViewer } from '@technology/webgl-viewer/dist/esnext/WebglViewer';
import { TrimbimPlugin } from '@technology/webgl-viewer-plugin-trimbim/dist/esnext/TrimbimPlugin';
import { Color } from 'three/src/math/Color';

import { NodeSolution, UniqueArticleData } from '../util/element-model';
import * as fromQCState from '../+state/quick-connector-shell.reducer';

@Component({
  selector: 'hcworkspace-solution-details',
  templateUrl: './solution-details.component.html',
  styleUrls: ['./solution-details.component.scss']
})
export class SolutionDetailsComponent implements OnInit {
  selectedSolutionLabel = 'selectedSolution';
  selectSolutionLabel = 'selectSolution';
  selectedSolution: NodeSolution;

  private loadedTrmbs: string[] = [];

  private readonly unknown = 'Unknown';
  
  @ViewChild('viewerParent') viewerParent: ElementRef;
  viewer: WebglViewer;

  constructor(private readonly solutionStore: Store<fromQCState.SolutionsState>) { }

  ngOnInit(): void {
    this.solutionStore
    .pipe(select(fromQCState.getSelectedSolution))
    .subscribe((selectedSolution: NodeSolution) => {
      this.selectedSolution = selectedSolution;
      console.log(selectedSolution);
      this.setEntity();
    });

    this.instantiateWebGlViewer();
  }

  /**
   * Sets entity and selects tab
   */
  private setEntity() {
    // based on what tab was previously selected, we keep it selected for the new entity
    
    if(this.selectedSolution != null){
      this.unloadWebGlViewer();
      if(this.selectedSolution.uniqueArticleData != null){
        this.loadWebGlViewer();
      }
    }else{
      this.unloadWebGlViewer();
    }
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
      this.loadedTrmbs.forEach((trb) => {
        this.viewer.unload(trb).catch(() => {});
      })
    }
  }

  /**
   * Loads web gl viewer
   */
  public loadWebGlViewer() {
    if (this.selectedSolution.uniqueArticleData[0].trimbnail === this.unknown) {
      return;
    }
    if (this.viewerParent && this.viewerParent.nativeElement) {
      // we take our trimbim file and load it into plugin
      this.viewerParent.nativeElement.appendChild(this.viewer);
    }
    this.selectedSolution.uniqueArticleData.forEach((articleData) => {
      this.getGeometryAsFile(articleData.trimbnail, articleData.trimbleId + '.trb').then(async (file) => {
        await this.viewer.load(file, { fitToView: true});
        await this.loadedTrmbs.push(articleData.trimbleId + '.trb')
      });
    })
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
     background: {
       topColor: new Color(0xffeeeeee),
       bottomColor: new Color(0xffeeeeee),
     },
   }).addPlugin(new TrimbimPlugin());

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

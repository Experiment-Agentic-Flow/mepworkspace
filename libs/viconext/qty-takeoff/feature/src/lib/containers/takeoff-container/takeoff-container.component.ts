import { Component, OnInit } from '@angular/core';
import { LocalStorageService } from '@hcworkspace/shared/utilities/web-storage';

@Component({
  selector: 'mep-takeoff-container',
  templateUrl: './takeoff-container.component.html',
  styleUrls: ['./takeoff-container.component.scss']
})
export class TakeoffContainerComponent implements OnInit {

  defaultCanvasSplit = 70;
  defaultBottomPanelSplit = 30;
  bottomPanelSplitSize: number;
  canvasSplitSize: number;
  splitSizeStorageKey = 'vicoNext_takeOffManager_splitSize';

    constructor(private localStorageService: LocalStorageService) { }

  ngOnInit(): void {
    this.getLatestSplitSize();
 }

  onDragEnd(e: { sizes: number[] }) {
    this.localStorageService.set(this.splitSizeStorageKey, e.sizes[1]);
  }

  private getLatestSplitSize() {
    const previousSplitSize = this.localStorageService.get<number>(this.splitSizeStorageKey);
    this.canvasSplitSize = previousSplitSize ? 100 - previousSplitSize : this.defaultCanvasSplit;
    this.bottomPanelSplitSize = previousSplitSize ? previousSplitSize : this.defaultBottomPanelSplit;
  }

}

import { Component, OnInit, QueryList, ViewChild, ViewChildren } from '@angular/core';
import { LocalStorageService } from '@hcworkspace/shared/utilities/web-storage';
import { SplitAreaDirective, SplitComponent } from 'angular-split';

@Component({
  selector: 'mep-takeoff-container',
  templateUrl: './takeoff-container.component.html',
  styleUrls: ['./takeoff-container.component.scss'],
})
export class TakeoffContainerComponent implements OnInit {
  @ViewChildren(SplitAreaDirective) splitArea: QueryList<SplitAreaDirective>;
  @ViewChild(SplitComponent) splitComponent: SplitComponent;

  defaultCanvasSplit = 70;
  defaultBottomPanelSplit = 30;
  bottomPanelSplitSize: number;
  canvasSplitSize: number;
  splitSizeStorageKey = 'vicoNext_takeOffManager_splitSize';
  isSplitDisabled = false;
  isBottomPanelOpen = false;

  constructor(private localStorageService: LocalStorageService) {}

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
    this.isSplitDisabled = false;
  }

  onPanelStateChange(isPanelOpen: boolean) {
    if (isPanelOpen) {
      this.isSplitDisabled = isPanelOpen;
      this.collapseBottomPanel();
    } else {
      this.isSplitDisabled = isPanelOpen;
      this.expandBottomPanel();
    }
  }

  private collapseBottomPanel() {
    this.isBottomPanelOpen = false;
    if (this.splitArea && this.splitComponent) {
      this.splitComponent.unit = 'pixel';
      this.bottomPanelSplitSize = 46;
    }
  }
  private expandBottomPanel() {
    this.isBottomPanelOpen = true;
    if (this.splitArea && this.splitComponent) {
      this.splitComponent.unit = 'percent';
      this.getLatestSplitSize();
    }
  }
}

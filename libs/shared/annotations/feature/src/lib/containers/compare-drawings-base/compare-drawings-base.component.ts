import { AfterViewInit, Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { NavigationFacade } from '@hcworkspace/shared/navigation/data-access';
import { DrawingCompareConfig } from 'libs/shared/annotations/model/src/lib/drawing-compare-config';
import { CanvasManager } from '@hcworkspace/shared/canvas-framework/util';
import { TransformValues } from '@hcworkspace/shared/annotations/model';

@Component({
  selector: 'mep-compare-drawings-base',
  templateUrl: './compare-drawings-base.component.html',
  styleUrls: ['./compare-drawings-base.component.scss']
})
export class CompareDrawingsBaseComponent implements OnInit, OnDestroy, AfterViewInit {

  @Output() deactivateDrawingCompareMode = new EventEmitter<any>();

  @Input() drawingCompareConfig: DrawingCompareConfig;

  revisedImageTransformValues: TransformValues;

  constructor(
    private navigationFacade: NavigationFacade,
    private canvasManager: CanvasManager
  ) {}

  ngOnInit(): void {
    this.updateSideBarSettings(false);

    // hardcoding the transformation values
    this.revisedImageTransformValues = {
      a: 1.451984,
      b: -0.034095,
      c: 0.035646,
      d: 1.448919,
      tx: 42.748760,
      ty: 43.631375
    };
  }

  ngAfterViewInit() {
    this.canvasManager.loadDrawingsForCompare(this.drawingCompareConfig, this.revisedImageTransformValues);
  }

  onDeactivateDrawingCompareMode(): void {
    this.deactivateDrawingCompareMode.emit();
  }

  updateSideBarSettings(state: boolean): void {
    setTimeout(() => { this.navigationFacade.setIsSidebarShown(state); });
  }

  ngOnDestroy(): void {
    this.updateSideBarSettings(true);
  }
}

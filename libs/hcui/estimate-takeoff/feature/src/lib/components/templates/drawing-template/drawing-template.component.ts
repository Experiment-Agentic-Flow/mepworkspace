import { takeUntil } from 'rxjs/operators';
import { Component, Input, OnDestroy } from '@angular/core';
import { EstimateLineItem, Origin } from '@hcworkspace/data-models/estimate-models';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { StateService } from '../../../application-services/state.service';
import { Subject } from 'rxjs';
import { Drawing } from '@hcworkspace/shared/drawings/data-access';

@Component({
  selector: 'mep-drawing-template',
  templateUrl: './drawing-template.component.html',
  styleUrls: ['./drawing-template.component.scss'],
})
export class DrawingTemplateComponent extends BaseCellTemplateComponent implements OnDestroy {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;

  private readonly unsubscribe$ = new Subject<void>();

  drawings: Drawing[];

  constructor(private stateService: StateService) {
    super();
    this.stateService.allDrawings$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((allDrawings: Drawing[]) => (this.drawings = allDrawings));
  }

  getDrawingName(lineItem: EstimateLineItem) {
    const drawing: Drawing = this.drawings.find((drawing) => drawing.id === lineItem.drawingId);
    return lineItem.origin === Origin.Model3D ? lineItem.drawingName : drawing?.name;
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}

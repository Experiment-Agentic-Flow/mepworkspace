import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import * as TakeoffOrchestratorActions from '../takeoff-orchestrator.actions';
import { map } from 'rxjs/operators';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { AssemblyType, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';

@Injectable()
export class LinkLineItemOrchestratorEffects {
  constructor(private actions$: Actions) {}

  // showLinkLineItemSnackbar$ = createEffect(() => {
  //   return this.actions$
  //     .pipe
  //      ofType(TakeoffOrchestratorActions.showLinkLineItemSnackbar),
  //      map((action) => {
  //       //const lineItemType = this.getLineItemType(action.lineItem);
  //       // const takeoffTool =
  //       //   lineItemType === AnnotationGroupType.lengthTakeoff
  //       //     ? this.toolsProvider.lengthTakeoffAnnotation
  //       //     : this.toolsProvider.manualCountTakeoffAnnotation;
  
  //      })
  //     // tap((action) => {
  //     //   this.snackbarService.openSnackBar(action.message, action.action);
  //     // })
      
  // });

  private getLineItemType(lineItem: EstimateLineItem) {
    if (
      (lineItem.isAssembly && lineItem.assemblyType === AssemblyType.Count) ||
      lineItem.measureType === ItemMeasureType.Count
    ) {
      return AnnotationGroupType.manualCountTakeoff;
    } else if (
      (lineItem.isAssembly && lineItem.assemblyType === AssemblyType.Length) ||
      (lineItem.isAssembly && lineItem.assemblyType === AssemblyType.LengthAndCount) ||
      lineItem.measureType === ItemMeasureType.Length
    ) {
      return AnnotationGroupType.lengthTakeoff;
    }
  }

}

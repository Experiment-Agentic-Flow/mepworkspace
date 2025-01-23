import { CUSTOM_ELEMENTS_SCHEMA, Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgModel } from '@angular/forms';
import { Observable } from 'rxjs';
import { TranslocoDirective } from '@ngneat/transloco';

import { CableFacade } from '@hcworkspace/electricaldomain/cable/data-access';
import { BooleanOptions, NumberOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { isNumberValid, validateNumberModel } from 'libs/electricaldomain/common/data-access/src/lib/common.functions';

@Component({
  selector: 'mep-cable-grouped-cables',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslocoDirective],
  templateUrl: './cable-grouped-cables.component.html',
  styleUrls: ['./cable-grouped-cables.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class CableGroupedCablesComponent implements OnInit {
  static validationGroup = 'GroupedCables';

  readonly noGroupedCablesInputName:string = 'noGrpdCables';

  groupedNoInGroup$: Observable<number | undefined>;
  groupedNoInGroupOpts$: Observable<NumberOptions | undefined>;
  groupedIsSimulataneousOverload$: Observable<boolean | undefined>;
  groupedIsSimulataneousOverloadOpts$: Observable<BooleanOptions | undefined>;
  isGrpdCablesValid: boolean;

  constructor(private cableFacade: CableFacade) {
    this.groupedNoInGroup$ = cableFacade.groupedNoInGroup$;
    this.groupedNoInGroupOpts$ = cableFacade.groupedNoInGroupOpts$;
    this.groupedIsSimulataneousOverload$ = cableFacade.groupedIsLiableToSimLoad$;
    this.groupedIsSimulataneousOverloadOpts$ = cableFacade.groupedIsLiableToSimLoadOpts$;
    this.isGrpdCablesValid = true;
  }

  ngOnInit() {
    // We have to remove a possible validation error here because the grouped cables input control doesn't write invalid values to state,
    // so the ValidationErrors dictionary can be out of sync with the input control when a new instance of the component is created:
    this.cableFacade.updateGroupingValidationErrors(
      true,
      CableGroupedCablesComponent.validationGroup,
      this.noGroupedCablesInputName);
  }
  // ngOnDestroy() {
  //   // We have to remove a possible validation error here because the grouped cables input control doesn't write invalid values to state,
  //   // so the ValidationErrors dictionary can be out of sync with the input control when a new instance of the component is created:
  //   this.cableFacade.updateGroupingValidationErrors(
  //     true,
  //     CableGroupedCablesComponent.validationGroup,
  //     this.noGroupedCablesInputName);
  // }

  validateNoOfGroupedCablesModel = validateNumberModel;

  checkNoInGroupValid(noInGroup: number | null, opts: NumberOptions): boolean {
    this.isGrpdCablesValid = Number.isInteger(noInGroup) && isNumberValid(noInGroup, opts);
    return this.isGrpdCablesValid;
  }

  updateNoInGroup(change: number, model: NgModel, opts: NumberOptions): void {

    const updatedValue = model.value + change;
    
    if (this.checkNoInGroupValid(updatedValue, opts)) {

      this.cableFacade.updateGroupingValidationErrors(
        true,
        CableGroupedCablesComponent.validationGroup,
        model.name
      );

      this.cableFacade.updateNoInGroup(updatedValue);
    }
    
    this.isGrpdCablesValid = true;
  }
  
  onAddGrpdCable(model: NgModel, opts: NumberOptions): void {
    this.updateNoInGroup(1, model, opts);
  }
  
  onRemoveGrpdCable(model: NgModel, opts: NumberOptions): void {
    this.updateNoInGroup(-1, model, opts);
  }
  
  onNoGrpdCablesEditing(model: NgModel, opts: NumberOptions): void {
 
    const isNoGrpdCablesValid = this.checkNoInGroupValid(model.value, opts);
 
    this.cableFacade.updateGroupingValidationErrors(
      isNoGrpdCablesValid,
      CableGroupedCablesComponent.validationGroup,
      model.name
    );
  }

  onNoGrpdCablesEditComplete(noInGroup: number | null, opts: NumberOptions): void {
 
    const isNoGrpdCablesValid = this.checkNoInGroupValid(noInGroup, opts);
 
    if ((noInGroup !== null) && isNoGrpdCablesValid) {
      this.cableFacade.updateNoInGroup(noInGroup);
    }
  }

  onUpdateIsSimultaneousOverload(isChecked: boolean): void {
    this.cableFacade.updateIsSimLoad(isChecked);
  }
}

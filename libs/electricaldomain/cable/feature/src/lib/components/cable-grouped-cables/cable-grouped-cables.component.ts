import { CUSTOM_ELEMENTS_SCHEMA, Component, OnInit } from '@angular/core';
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

  readonly noGroupedCablesInputName: string = 'noGrpdCables';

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
      const noInGroupWithOptions = this.cableFacade.noInGroupWithOptionsSignal();

      if(noInGroupWithOptions.options){
        const isValid = this.checkNoInGroupValid(noInGroupWithOptions.value, noInGroupWithOptions.options);
 
        this.cableFacade.updateGroupingValidationErrors(
          isValid,
          CableGroupedCablesComponent.validationGroup,
          this.noGroupedCablesInputName
        );
      }
      else{
        console.log("%cnoInGroupWithOptions:", "background:rgb(235, 248, 248); color: green;");
        console.log(noInGroupWithOptions);
      }
  }

  validateNoOfGroupedCablesModel = validateNumberModel;

  checkNoInGroupValid(noInGroup: number | null, opts: NumberOptions): boolean {
    this.isGrpdCablesValid = Number.isInteger(noInGroup) && isNumberValid(noInGroup, opts);
    return this.isGrpdCablesValid;
  }

  updateNoInGroup(model: NgModel, change: number, opts: NumberOptions): void {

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
    this.updateNoInGroup(model, 1, opts);
  }
  
  onRemoveGrpdCable(model: NgModel, opts: NumberOptions): void {
    this.updateNoInGroup(model, -1, opts);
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

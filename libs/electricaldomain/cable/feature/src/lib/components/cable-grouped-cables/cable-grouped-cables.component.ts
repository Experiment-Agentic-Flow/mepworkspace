import { AfterViewInit, CUSTOM_ELEMENTS_SCHEMA, Component, ElementRef, Input, ViewChild } from '@angular/core';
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
export class CableGroupedCablesComponent implements AfterViewInit {
  static validationGroup = 'CableGroupedCablesComponent';

  @ViewChild('noGrpdCables')noGroupedCablesInput: ElementRef | undefined;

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
  ngAfterViewInit() {
    // console.log("%cnoGrpdCables:", "background:rgb(235, 248, 248); color: green;");

    // We have to do this because the input control doesn't write invalid values to state, so the ValidationErrors
    // dictionary can be out of sync with the input control when a new instance of the component is created:
    if (this.noGroupedCablesInput) {
      this.cableFacade.updateGroupingValidationErrors(
        true,
        CableGroupedCablesComponent.validationGroup,
        this.noGroupedCablesInput.nativeElement.name);
    }
  }

  validateNoOfGroupedCablesModel = validateNumberModel;

  checkNoInGroupValid(noInGroup: number | null, opts: NumberOptions): boolean {
    this.isGrpdCablesValid = Number.isInteger(noInGroup) && isNumberValid(noInGroup, opts);
    return this.isGrpdCablesValid;
  }

  onAddGrpdCable(model: NgModel, opts: NumberOptions): void {
    if (this.checkNoInGroupValid(model.value + 1, opts)) {

      this.cableFacade.updateGroupingValidationErrors(
        true,
        CableGroupedCablesComponent.validationGroup,
        model.name
      );
    
      this.cableFacade.updateNoInGroup(model.value + 1);
    }
    this.isGrpdCablesValid = true; //Set the IsValid property to true to prevent error when the limit is exceeded.
  }

  onRemoveGrpdCable(model: NgModel, opts: NumberOptions): void {
    if (this.checkNoInGroupValid(model.value - 1, opts)) {

      this.cableFacade.updateGroupingValidationErrors(
        true,
        CableGroupedCablesComponent.validationGroup,
        model.name
      );
    
      this.cableFacade.updateNoInGroup(model.value - 1);
    }
    this.isGrpdCablesValid = true; //Set the IsValid property to true to prevent error when the limit is exceeded.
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

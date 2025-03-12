import { CommonModule } from '@angular/common';
import { Component, Signal } from '@angular/core';
import { FormsModule, NgModel } from '@angular/forms';
import { Observable } from 'rxjs';
import { TranslocoDirective } from '@ngneat/transloco';

import { DistributionBoardFacade, Diversity, DiversityMode, DiversityOptions } from '@hcworkspace/electricaldomain/distributionboard/data-access';

import * as CommonConstants from 'libs/electricaldomain/common/data-access/src/lib/common.constants';
import { isNumberValid, numberValidationErrorShort, validateNumberModel } from 'libs/electricaldomain/common/data-access/src/lib/common.functions';
import { NumberOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'mep-db-demandthreshold',
  standalone: true,
  imports: [
    CommonModule,
    TranslocoDirective,
    FormsModule,
  ],
  templateUrl: './distributionboard-demandthreshold.component.html',
  styleUrls: ['./distributionboard-demandthreshold.component.scss'],
})
export class DistributionboardDemandthresholdComponent {
  static validationGroup: string = CommonConstants.DemandThreshold;

  readonly localDemandThresholdInputName: string = CommonConstants.localDemandThreshold;

  isInputEnabledSignal: Signal<Boolean>;
  isApplyEnabledSignal: Signal<Boolean>;

  diversityOptions$: Observable<DiversityOptions | undefined>;

  diversity: Diversity | null = null;
  localDemandThreshold: number | null = null;
  
  constructor(private distributionBoardFacade: DistributionBoardFacade) {

    this.isInputEnabledSignal = distributionBoardFacade.isInputEnabledSignal;
    this.isApplyEnabledSignal = distributionBoardFacade.isApplyEnabledSignal;

    distributionBoardFacade.diversity$.pipe(takeUntilDestroyed()).subscribe(diversity => {
      
      this.diversity = diversity ?? null;
      this.localDemandThreshold = diversity?.demandThreshold?.localDemandThreshold ?? null;
    });

    this.diversityOptions$ = distributionBoardFacade.diversityOptions$;
    
    this.distributionBoardFacade.updateBoardLoadingMethodValidationErrors(
      true,
      DistributionboardDemandthresholdComponent.validationGroup,
      this.localDemandThresholdInputName
    );
  }

  validateLocalDemandThresholdModel = validateNumberModel;

  checkIfLocalDemandThresholdValid(localDemandThreshold: number | null, numberOptions: NumberOptions) : boolean{
    return isNumberValid(localDemandThreshold, numberOptions, false);
  }

  onLocalDemandThresholdEditing(model: NgModel, numberOptions: NumberOptions): void {
 
    const isValid = this.checkIfLocalDemandThresholdValid(model.value, numberOptions);

    this.distributionBoardFacade.updateBoardLoadingMethodValidationErrors(
      isValid,
      DistributionboardDemandthresholdComponent.validationGroup,
      model.name
    );
  }

  onLocalDemandThresholdEditComplete(localDemandThreshold: number | null, numberOptions: NumberOptions): void {
 
    const isValid = this.checkIfLocalDemandThresholdValid(localDemandThreshold, numberOptions);

    if(!isValid) { return; }

    this.distributionBoardFacade.updateLocalDemandThreshold(localDemandThreshold!);
  }

  isDefinedLoadDiversity(): boolean{
    return this.diversity?.diversityMode === DiversityMode.DefineLoad;
  }

  getLocalDemandThresholdError(propertyName: string, numberOptions: NumberOptions): string {
    return numberValidationErrorShort(propertyName, numberOptions);
  }
}

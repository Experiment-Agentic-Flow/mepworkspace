import { CUSTOM_ELEMENTS_SCHEMA, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CableFacade, InGroundProperties, InGroundPropertiesOptions } from '@hcworkspace/electricaldomain/cable/data-access';
import { NumberOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { Observable } from 'rxjs';
import { FormsModule, NgModel } from '@angular/forms';
import { OverrideButtonsComponent } from '@hcworkspace/electricaldomain/common/components/override-buttons';
import { isNumberValid } from 'libs/electricaldomain/common/data-access/src/lib/common.functions';
import { TranslocoDirective } from '@ngneat/transloco';

@Component({
  selector: 'mep-cable-depth-of-lay-ui',
  standalone: true,
  imports: [CommonModule, FormsModule, OverrideButtonsComponent, TranslocoDirective],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './cable-depth-of-lay.ui.html',
  styleUrls: ['./cable-depth-of-lay.ui.scss'],
})
export class CableDepthOfLayUi {
  static validationGroup = 'DepthOfLay';

  inGroudProperties$: Observable<InGroundProperties | undefined>;
  inGroudPropertiesOptions$: Observable<InGroundPropertiesOptions | undefined>;
  calculatedCd$: Observable<number | undefined>;

  private isDepthOfLayValid: boolean;
  private isOverrideCdValid: boolean;

  constructor(private cableFacade: CableFacade) {
    this.inGroudProperties$ = cableFacade.inGroudProperties$;
    this.inGroudPropertiesOptions$ = cableFacade.fetchedInGroundPropertiesOptions$;
    this.calculatedCd$ = cableFacade.fetchedCalculatedCd$;
    this.isDepthOfLayValid = true;
    this.isOverrideCdValid = true;
  }

  checkIfDepthOfLayValid(dol: number | null, opts: NumberOptions): boolean {
    this.isDepthOfLayValid = isNumberValid(dol, opts);
    return this.isDepthOfLayValid;
  }

  checkIfCdValid(cd: string, cdOpts: NumberOptions, shouldOverrideCd: boolean): boolean {
    this.isOverrideCdValid = shouldOverrideCd ? isNumberValid(Number(cd), cdOpts) : true;
    return this.isOverrideCdValid;
  }


  onOverrideCdEditing(model: NgModel, opts: NumberOptions, shouldOverrideCd: boolean): void {
 
    const isCdValid = this.checkIfCdValid(model.value, opts, shouldOverrideCd);
 
    this.cableFacade.updateGroupingValidationErrors(
      isCdValid,
      CableDepthOfLayUi.validationGroup,
      model.name
    );
  }
  onOverrideCdEditComplete(overrideCdValue: string): void {
    if (this.isOverrideCdValid) {
      this.cableFacade.overrideCdUpdated(Number(overrideCdValue));
    }
  }

  // checkApplyBtnStatus() : void {
  //   this.cableFacade.updateApplyEnable( this.isOverrideCdValid && this.isDepthOfLayValid );
  // }
  onDepthOfLayEditing(model: NgModel, opts: NumberOptions): void {
 
    const isDepthOfLayValid = this.checkIfDepthOfLayValid(model.value, opts);
 
    this.cableFacade.updateGroupingValidationErrors(
      isDepthOfLayValid && this.isOverrideCdValid,
      CableDepthOfLayUi.validationGroup,
      model.name
    );
  }

  // onUpdateDepthOfLay(dol: number): void {
  //   if (this.isDepthOfLayValid) {
  //     this.cableFacade.depthOfLayUpdated(dol);
  //   }
  // }
  onDepthOfLayEditComplete(depthOfLay: number | null, opts: NumberOptions): void {
 
    const isDepthOfLayValid = this.checkIfDepthOfLayValid(depthOfLay, opts);
 
    if ((depthOfLay !== null) && isDepthOfLayValid && this.isOverrideCdValid) {
      this.cableFacade.depthOfLayUpdated(depthOfLay);
    }
  }

  onUpdateShouldOverrideCd(updatedValue: boolean) {
    this.cableFacade.updateShouldOverrideCd(updatedValue);
  }

}


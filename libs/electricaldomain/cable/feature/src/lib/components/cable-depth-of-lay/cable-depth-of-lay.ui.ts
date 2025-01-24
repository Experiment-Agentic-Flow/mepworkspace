import { CUSTOM_ELEMENTS_SCHEMA, Component, OnInit } from '@angular/core';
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
export class CableDepthOfLayUi implements OnInit {
  static validationGroup = 'DepthOfLay';

  readonly depthOfLayInputName: string = 'depthOfLay';
  readonly overrideCdInputName: string = 'overrideCd';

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

  ngOnInit() {
    const depthOfLayWithOptions = this.cableFacade.depthOfLayWithOptionsSignal();

    if(depthOfLayWithOptions.options){

      const isValid = this.checkIfDepthOfLayValid(depthOfLayWithOptions.value, depthOfLayWithOptions.options);

      this.cableFacade.updateDetailsValidationErrors(
        isValid,
        CableDepthOfLayUi.validationGroup,
        this.depthOfLayInputName
      );
    }
    else{
      console.log("%cdepthOfLayWithOptions:", "background:rgb(235, 248, 248); color: green;");
      console.log(depthOfLayWithOptions);
    }

    const overrideCdWithOptions = this.cableFacade.overrideCdWithOptionsSignal();
    const shouldOverrideCd = this.cableFacade.shouldOverrideCdSignal();

    if(overrideCdWithOptions.options){

      const isValid = this.checkIfCdValid(overrideCdWithOptions.value, overrideCdWithOptions.options, shouldOverrideCd ?? true);

      this.cableFacade.updateDetailsValidationErrors(
        isValid,
        CableDepthOfLayUi.validationGroup,
        this.overrideCdInputName
      );
    }
    else{
      console.log("%coverrideCdWithOptions:", "background:rgb(235, 248, 248); color: green;");
      console.log(overrideCdWithOptions);
    }
  }

  checkIfDepthOfLayValid(dol: number | null, opts: NumberOptions): boolean {
    this.isDepthOfLayValid = isNumberValid(dol, opts);
    return this.isDepthOfLayValid;
  }

  // checkApplyBtnStatus() : void {
  //   this.cableFacade.updateApplyEnable( this.isOverrideCdValid && this.isDepthOfLayValid );
  // }
  onDepthOfLayEditing(model: NgModel, opts: NumberOptions): void {
 
    const isDepthOfLayValid = this.checkIfDepthOfLayValid(model.value, opts);
 
    this.cableFacade.updateDetailsValidationErrors(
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
 
    if ((depthOfLay !== null) && isDepthOfLayValid) {
      this.cableFacade.depthOfLayUpdated(depthOfLay);
    }
  }

  checkIfCdValid(cd: number | null, cdOpts: NumberOptions, shouldOverrideCd: boolean): boolean {
    
    this.isOverrideCdValid = shouldOverrideCd ? isNumberValid(cd, cdOpts) : true;
    return this.isOverrideCdValid;
  }

  onOverrideCdEditing(model: NgModel, opts: NumberOptions, shouldOverrideCd: boolean): void {
 
    const isValid = this.checkIfCdValid(model.value, opts, shouldOverrideCd);
 
    this.cableFacade.updateDetailsValidationErrors(
      isValid,
      CableDepthOfLayUi.validationGroup,
      model.name
    );
  }

  onOverrideCdEditComplete(overrideCd: number | null, opts: NumberOptions, shouldOverrideCd: boolean): void {
 
    const isValid = this.checkIfCdValid(overrideCd, opts, shouldOverrideCd);
 
    if ((overrideCd !== null) && isValid) {
      this.cableFacade.overrideCdUpdated(overrideCd);
    }
  }

  onUpdateShouldOverrideCd(updatedValue: boolean) {
    this.cableFacade.updateShouldOverrideCd(updatedValue);
  }
}

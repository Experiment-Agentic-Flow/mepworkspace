import { CUSTOM_ELEMENTS_SCHEMA, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CableFacade, CableSize, InGroundProperties, InGroundPropertiesOptions } from '@hcworkspace/electricaldomain/cable/data-access';
import { NumberOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { Observable } from 'rxjs';
import { FormsModule } from '@angular/forms';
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
  size$: Observable<CableSize | undefined>;
  inGroudProperties$: Observable<InGroundProperties | undefined>;
  inGroudPropertiesOptions$: Observable<InGroundPropertiesOptions | undefined>;
  calculatedCd$: Observable<number | undefined>;

  private isDepthOfLayValid: boolean;
  private isOverrideCdValid: boolean;

  constructor(private cableFacade: CableFacade) {
    this.size$ = cableFacade.size$;
    this.inGroudProperties$ = cableFacade.inGroudProperties$;
    this.inGroudPropertiesOptions$ = cableFacade.fetchedInGroundPropertiesOptions$;
    this.calculatedCd$ = cableFacade.fetchedCalculatedCd$;
    this.isDepthOfLayValid = true;
    this.isOverrideCdValid = true;
  }


  checkIfDepthOfLayValid(dol: number, opts: NumberOptions): boolean {
    this.isDepthOfLayValid = dol !== null && isNumberValid(dol, opts);
    return this.isDepthOfLayValid;
  }

  checkIfCdValid(cd: string, cdOpts: NumberOptions, shouldOverrideCd: boolean): boolean {
    this.isOverrideCdValid = shouldOverrideCd ? isNumberValid(Number(cd), cdOpts) : true;
    return this.isOverrideCdValid;
  }

  onUpdateDepthOfLay(dol: number): void {
    if (this.isDepthOfLayValid) {
      this.cableFacade.depthOfLayUpdated(dol);
    }
  }

  onUpdateOverrideCd(overrideCdValue: string): void {
    if (this.isOverrideCdValid) {
      this.cableFacade.overrideCdUpdated(Number(overrideCdValue));
    }
  }

  checkApplyBtnStatus() : void {
    this.cableFacade.updateApplyEnable( this.isOverrideCdValid && this.isDepthOfLayValid );
  }

  onUpdateShouldOverrideCd(updatedValue: boolean) {
    this.cableFacade.updateShouldOverrideCd(updatedValue);
  }

}


import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CableFacade } from '@hcworkspace/electricaldomain/cable/data-access';
import { NumberOptions, SpacingOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { Observable } from 'rxjs';
import { isNumberValid } from 'libs/electricaldomain/common/data-access/src/lib/common.functions';
import { FormsModule } from '@angular/forms';
import { TranslocoDirective } from '@ngneat/transloco';
import { MatSelectChange, MatSelectModule } from '@angular/material/select';

@Component({
  selector: 'mep-cable-grouped-spacing',
  standalone: true,
  imports: [CommonModule, FormsModule, MatSelectModule, TranslocoDirective],
  templateUrl: './cable-grouped-spacing.component.html',
  styleUrls: ['./cable-grouped-spacing.component.scss'],
})
export class CableGroupedSpacingComponent {
  spacing$: Observable<number | undefined>;
  spacingOpts$: Observable<SpacingOptions | undefined>;
  isSpacingValid: boolean;

  constructor(private cableFacade: CableFacade) {
    this.spacing$ = cableFacade.spacing$;
    this.spacingOpts$ = cableFacade.spacingOpts$;
    this.isSpacingValid = true;
  }

  checkIfSpacingValid(spacing: number, opts: NumberOptions): boolean {
    this.isSpacingValid = isNumberValid(spacing, opts);

    return this.isSpacingValid;
  }

  onUpdateSpacing(spacing: number, opts: NumberOptions): void {
    if(this.checkIfSpacingValid(spacing, opts)){
      this.cableFacade.updateSpacing(spacing);
    }
    
  }

  onUpdateSpacingDropDown(event: MatSelectChange){
    this.cableFacade.updateSpacing(event.value)
  }

  checkApplyBtnStatus() : void {
    this.cableFacade.updateApplyEnable( this.isSpacingValid );
  }

}

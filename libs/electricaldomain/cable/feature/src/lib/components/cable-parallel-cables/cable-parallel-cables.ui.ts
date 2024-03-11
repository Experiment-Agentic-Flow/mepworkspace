import { CUSTOM_ELEMENTS_SCHEMA, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CableFacade, ParallelCablesSettings, ParallelCablesSettingsOptions } from '@hcworkspace/electricaldomain/cable/data-access';
import { Observable } from 'rxjs';
import { defineCustomElements } from '@trimble-oss/modus-web-components/loader';
import { FormsModule } from '@angular/forms';
import { NumberOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { isNumberValid } from 'libs/electricaldomain/common/data-access/src/lib/common.functions';

defineCustomElements();

@Component({
  selector: 'mep-cable-parallel-cables-ui',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './cable-parallel-cables.ui.html',
  styleUrls: ['./cable-parallel-cables.ui.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class CableParallelCablesUi {

  parallelCables$: Observable<ParallelCablesSettings | undefined>;
  parallelCablesOptions$: Observable<ParallelCablesSettingsOptions | undefined>;
  isParallelCableValid: boolean;

  constructor(private cableFacade: CableFacade) {
    this.parallelCables$ = cableFacade.parallelCables$;
    this.parallelCablesOptions$ = cableFacade.fetchedParallelCablesSettingsOptions$;
    this.isParallelCableValid = true;
  }

  checkParallelCableValid(noParaCable: number, opts: NumberOptions) : boolean {
    this.isParallelCableValid = isNumberValid(noParaCable, opts);
    return this.isParallelCableValid;
  }

  onAddParallelCable(noParaCable: number, opts: NumberOptions): void {
    if(this.checkParallelCableValid(noParaCable + 1, opts)){
      this.cableFacade.updateParallelCable(noParaCable + 1);
    }
    this.isParallelCableValid = true;
  }

  onRemoveParallelCable(noParaCable: number, opts: NumberOptions): void {
    if(this.checkParallelCableValid(noParaCable - 1, opts)){
      this.cableFacade.updateParallelCable(noParaCable - 1);
    }
    this.isParallelCableValid = true;
  }

  onUpdateParallelCable(noParaCable: number, opts: NumberOptions): void {
    if(this.checkParallelCableValid(noParaCable, opts)){
      this.cableFacade.updateParallelCable(noParaCable);
    }
    
  }

  isNoInParallelValid(): boolean {
    return true;
  }

  onUpdateIsSpacedMoreThanTwo(isSpacedMoreThanTwo: boolean): void { this.cableFacade.updateSpacedMoreThanTwo(isSpacedMoreThanTwo) }
}

import { CUSTOM_ELEMENTS_SCHEMA, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { defineCustomElements } from '@trimble-oss/modus-web-components/loader';
import { CableFacade, CableTypeOptions } from '@hcworkspace/electricaldomain/cable/data-access';
import {MatSelectChange, MatSelectModule} from '@angular/material/select';
import { Observable } from 'rxjs';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { TranslocoDirective } from '@ngneat/transloco';

defineCustomElements();
@Component({
  selector: 'mep-cable-type-ui',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  imports: [CommonModule,FormsModule, MatSelectModule, MatIconModule, TranslocoDirective],
  templateUrl: './cable-type.ui.html',
  styleUrls: ['./cable-type.ui.scss'],
})
export class CableTypeUi {

  cableTypeId$: Observable<number | undefined>;
  cableTypeIdOpts$ : Observable<CableTypeOptions | undefined>;

  constructor(private cableFacade: CableFacade) {
    this.cableTypeId$ = cableFacade.cableTypeId$;
    this.cableTypeIdOpts$ = cableFacade.fetchedCableTypeOptions$;
  }

  getCableTypeIdText(cableTypeId: number, opts: CableTypeOptions) : string {
    let cableType = opts.id.availableOptions.find((cblOpts) => cblOpts.value == cableTypeId);
    return cableType?.description! + ' ' + cableType?.material!;
  }

  getCableTypeDescriptionText(cableTypeId: number | null, opts: CableTypeOptions | null | undefined): string {
    if (!cableTypeId || !opts) {
      return '';
    }
    let cableType = opts.id.availableOptions.find((cblOpts) => cblOpts.value == cableTypeId);
    if (!cableType?.description) {
      return '';
    }
    return cableType.description;
  }

  getCableTypeMaterialText(cableTypeId: number | null, opts: CableTypeOptions | null | undefined): string {
    if (!cableTypeId || !opts) {
      return '';
    }
    let cableType = opts.id.availableOptions.find((cblOpts) => cblOpts.value == cableTypeId);
    if (!cableType?.material) {
      return '';
    }
    return cableType.material;
  }
  
  getCableTypeCodesText(cableTypeId: number | null, opts: CableTypeOptions | null | undefined): string {
  
    if (!cableTypeId || !opts) {
      return '';
    } 
    let cableType = opts.id.availableOptions.find((cblOpts) => cblOpts.value == cableTypeId);
    if (!cableType?.codes) {
      return '';
    }
    if (cableType.codes.length == 0) {
      return '';
    }
    let codesText = '(';
    for (let index = 0; index < cableType.codes.length; index++) {
      const code = cableType.codes[index];
      codesText += code;
      if (index < cableType.codes.length - 1) {
        codesText += ' ';
      }
    }
    codesText += ')';
    return codesText;
  }

  addAndFormatCodesText(codes: string[]){
    if (codes.length == 0) {
      return '';
    }
    let codesText = '(';
    for (let index = 0; index < codes.length; index++) {
      const code = codes[index];
      codesText += code;
      if (index < codes.length - 1) {
        codesText += ' ';
      }
    }
    codesText += ')';
    return codesText;
  }

  onUpdateCableType(event: MatSelectChange): void {
    console.log("Entered the \"onUpdateCableType\" function");
    console.log(event);
    this.cableFacade.typeIdChanged(event.value);
  }

  
}

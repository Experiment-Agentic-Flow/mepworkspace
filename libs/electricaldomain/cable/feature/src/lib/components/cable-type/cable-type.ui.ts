import { CUSTOM_ELEMENTS_SCHEMA, Component, OnInit, Signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { defineCustomElements } from '@trimble-oss/modus-web-components/loader';
import { CableFacade, CableTypeOptions } from '@hcworkspace/electricaldomain/cable/data-access';
import {MatSelectChange, MatSelectModule} from '@angular/material/select';
import { Observable } from 'rxjs';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { TranslocoDirective } from '@jsverse/transloco';
import { HighlightPipe } from '../../../../../../common/pipes/highlight.pipe';

defineCustomElements();
@Component({
    selector: 'mep-cable-type-ui',
    schemas: [CUSTOM_ELEMENTS_SCHEMA],
    imports: [CommonModule, FormsModule, MatSelectModule, MatIconModule, TranslocoDirective, HighlightPipe],
    templateUrl: './cable-type.ui.html',
    styleUrls: ['./cable-type.ui.scss']
})
export class CableTypeUi {

  cableTypeId$: Observable<number | undefined>;
  cableTypeIdOpts$ : Observable<CableTypeOptions | undefined>;
  searchText: string = '';

  isInputEnabledSignal: Signal<boolean>;

  constructor(private cableFacade: CableFacade) {
    this.cableTypeId$ = cableFacade.cableTypeId$;
    this.cableTypeIdOpts$ = cableFacade.fetchedCableTypeOptions$;
    this.isInputEnabledSignal = cableFacade.inputEnabledSignal;
  }

  getCableTypeIdText(cableTypeId: number, opts: CableTypeOptions) : string {
    let cableType = opts.id.availableOptions.find((cblOpts) => cblOpts.value == cableTypeId);
    return cableType?.description! + ' ' + cableType?.material!;
  }

  getCableTypeDescriptionText(cableTypeId: number | null, opts: CableTypeOptions | null | undefined): string {
    if ((cableTypeId === null) || !opts) {
      return '';
    }
    let cableType = opts.id.availableOptions.find((cblOpts) => cblOpts.value == cableTypeId);
    if (!cableType?.description) {
      return '';
    }
    return cableType.description;
  }

  getCableTypeMaterialText(cableTypeId: number | null, opts: CableTypeOptions | null | undefined): string {
    if ((cableTypeId === null) || !opts) {
      return '';
    }
    let cableType = opts.id.availableOptions.find((cblOpts) => cblOpts.value == cableTypeId);
    if (!cableType?.material) {
      return '';
    }
    return cableType.material;
  }
  
  getCableTypeCodesText(cableTypeId: number | null, opts: CableTypeOptions | null | undefined): string {
    if ((cableTypeId === null) || !opts) {
      return '';
    }
    let cableType = opts.id.availableOptions.find((cblOpts) => cblOpts.value == cableTypeId);
    if (!cableType?.codes) {
      return '';
    }
    let codesText = this.addAndFormatCodesText(cableType.codes);
    return codesText;
  }

  addAndFormatCodesText(codes: string[]): string {
    if (codes.length == 0) {
      return '';
    }
    let codesText = '';
    for (let index = 0; index < codes.length; index++) {
      const code = codes[index];
      codesText += '(' + code + ')';
      if (index < codes.length - 1) {
        codesText += ' ';
      }
    }
    return codesText;
  }

  onUpdateCableType(event: MatSelectChange): void {
    console.log("Entered the \"onUpdateCableType\" function");
    console.log(event);
    this.cableFacade.typeIdChanged(event.value);
  }

  filterOptions(options: any[], search: string): any[] {
    if (!search) {
      return options;
    }
    const words = search.toLowerCase().split(/\s+/).filter(w => w);
    return options.filter(opt => {
      const description = opt.description?.toLowerCase() ?? '';
      const materialAndCodes = (opt.material ?? '') + ' ' + (this.addAndFormatCodesText(opt.codes ?? []) ?? '');
      const combined = description + ' ' + materialAndCodes.toLowerCase();
      // All words must be present
      return words.every(word => combined.includes(word));
    });
  }

  onSelectOpened(opened: boolean) {
    if (!opened) {
      this.searchText = '';
    }
  }
}

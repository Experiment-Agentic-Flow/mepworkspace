import { CUSTOM_ELEMENTS_SCHEMA, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { defineCustomElements } from '@trimble-oss/modus-web-components/loader';
import { CableFacade, CableTypeOptions } from '@hcworkspace/electricaldomain/cable/data-access';
import {MatSelectChange, MatSelectModule} from '@angular/material/select';
import { Observable } from 'rxjs';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { TranslocoDirective } from '@ngneat/transloco';
import Fuse from 'fuse.js';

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
  searchText: string = '';

  constructor(private cableFacade: CableFacade) {
    this.cableTypeId$ = cableFacade.cableTypeId$;
    this.cableTypeIdOpts$ = cableFacade.fetchedCableTypeOptions$;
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

  filterOptionsPlain(options: any[], search: string): any[] {
    if (!search) return options;
    const searchLowerCase = search.toLowerCase();
    console.log("%cFiltering options with search text: %s", "background:pink; color:black; padding:2px 4px; border-radius:2px;", searchLowerCase);
    console.log("Available options: ", options);
    return options.filter(opt =>
      (opt.description && opt.description.toLowerCase().includes(searchLowerCase)) ||
      (opt.material && opt.material.toLowerCase().includes(searchLowerCase)) ||
      (opt.codes && this.addAndFormatCodesText(opt.codes).toLowerCase().includes(searchLowerCase))
    );
  }

  filterOptions(options: any[], search: string): any[] {
    if (!search) return options;
    const fuse = new Fuse(options, {
      keys: ['description', 'material', 'codes'],
      threshold: 0.4 // Adjust for sensitivity (lower = stricter)
    });
    return fuse.search(search).map(result => result.item);
  }

  onSelectOpened(opened: boolean) {
    if (!opened) {
      this.searchText = '';
    }
  }
}

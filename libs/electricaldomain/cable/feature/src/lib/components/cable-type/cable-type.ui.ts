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
  description$ : string;
  material$ : string;

  constructor(private cableFacade: CableFacade) {
    this.cableTypeId$ = cableFacade.cableTypeId$;
    this.cableTypeIdOpts$ = cableFacade.fetchedCableTypeOptions$;
    this.description$ = '';
    this.material$ = '';
    this.cableTypeId$.subscribe(cableTypeId => {
      this.cableTypeIdOpts$.subscribe(opts => {
        if (cableTypeId !== undefined && opts !== undefined) {
          this.description$ = this.getCableTypeDescriptionText(cableTypeId, opts);
          this.material$ = this.getCableTypeMaterialText(cableTypeId, opts);
        }
      });
    });
  }

  getCableTypeIdText(cableTypeId: number, opts: CableTypeOptions) : string {
    let cableType = opts.id.availableOptions.find((cblOpts) => cblOpts.value == cableTypeId);
    return cableType?.description! + ' ' + cableType?.material.toString();
  }

  getCableTypeDescriptionText(cableTypeId: number, opts: CableTypeOptions) : string {
    let cableType = opts.id.availableOptions.find((cblOpts) => cblOpts.value == cableTypeId);
    return cableType?.description!;
  }

  getCableTypeMaterialText(cableTypeId: number, opts: CableTypeOptions) : string {
    let cableType = opts.id.availableOptions.find((cblOpts) => cblOpts.value == cableTypeId);
    return cableType?.material?.toString()!;
  }

  onUpdateCableType(event: MatSelectChange): void {
    console.log("Entered the \"onUpdateCableType\" function");
    console.log(event);
    this.cableFacade.typeIdChanged(event.value);
  }

  
}

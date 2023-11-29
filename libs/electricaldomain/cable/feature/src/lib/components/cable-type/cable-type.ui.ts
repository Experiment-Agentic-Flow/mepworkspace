import { CUSTOM_ELEMENTS_SCHEMA, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { defineCustomElements } from '@trimble-oss/modus-web-components/loader';
import { CableFacade, CableTypeOptions } from '@hcworkspace/electricaldomain/cable/data-access';
import {MatSelectChange, MatSelectModule} from '@angular/material/select';
import { Observable } from 'rxjs';
import { FormsModule } from '@angular/forms';


defineCustomElements();
@Component({
  selector: 'mep-cable-type-ui',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  imports: [CommonModule,FormsModule, MatSelectModule],
  templateUrl: './cable-type.ui.html',
  styleUrls: ['./cable-type.ui.scss'],
})
export class CableTypeUi implements OnInit {

  cableTypeId$: Observable<number | undefined>;
  cableTypeIdOpts$ : Observable<CableTypeOptions | undefined>;

  constructor(private cableFacade: CableFacade) {
    this.cableTypeId$ = cableFacade.cableTypeId$;
    this.cableTypeIdOpts$ = cableFacade.fetchedCableTypeOptions$;
  }

  ngOnInit(): void {
    
  }

  getCableTypeIdText(cableTypeId: number, opts: CableTypeOptions) : string {
    let cableType = opts.id.availableOptions.find((cblOpts) => cblOpts.value == cableTypeId);
    return cableType?.description! + ' ' + cableType?.material.toString();
  }

  onUpdateCableType(event: MatSelectChange): void {
    console.log("Entered the \"onUpdateCableType\" function");
    console.log(event);
    this.cableFacade.typeIdChanged(event.value);
  }

  onUpdateCableType1(event: any): void {
    console.log("Entered the \"onUpdateCableType\" function");
    console.log(event);
   // this.cableFacade.typeIdChanged(event.value);
  }
  
}

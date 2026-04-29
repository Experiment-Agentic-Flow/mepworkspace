import { CommonModule } from "@angular/common";
import { Component, OnInit, OnDestroy, input, inject } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { MatIconModule } from "@angular/material/icon";
import { MatSelectModule } from "@angular/material/select";
import { MatToolbar } from "@angular/material/toolbar";
import { MatTooltipModule } from "@angular/material/tooltip";
import { Cpc, CpcOptions } from "@hcworkspace/electricaldomain/cable/data-access";
import { TranslocoDirective } from "@jsverse/transloco";
import { DxPopupModule, DxButtonModule } from "devextreme-angular";
import { BulkEditFacade } from "libs/electricaldomain/bulkedit/data-access/src/lib/+state/bulkedit.facade";
import { BulkEditCpcComponent } from "./components/bulkedit-cpc/bulkedit-cpc.component";

@Component({
  selector: 'custom-cpc-editor',
  standalone: true,
  imports: [
    DxPopupModule,
    CommonModule,
    DxButtonModule,
    MatToolbar,
    TranslocoDirective,
    FormsModule,
    MatIconModule,
    MatTooltipModule,
    MatSelectModule,
    BulkEditCpcComponent
  ],
  templateUrl: './cpc.html',
  styleUrls: ['./cpc.scss'],
})
export class CustomCpcEditorComponent implements OnInit, OnDestroy {

   //Input properties from parent component
  cellInfoIp = input.required<any>();
  selectedCableId = input.required<string>();
  cpcIp = input.required<Cpc>();
  // cpcOptsIp = input.required<CpcOptions>();

  cpc : Cpc | undefined | null;
  cpcOpts : CpcOptions | null | undefined;

  private bulkEditFacade = inject(BulkEditFacade);

  showPopup = false;
  value: string;

  /**
   *
   */
  constructor() {
    
    // const id = this.cellInfoIp().value?.data?.id;
    // this.optsLocal = this.bulkEditFacade.rowOptionsSignal()[id ?? ''].options.cpc ?? null;
  }

  ngOnInit(): void {
    this.showPopup = true;
    let cableId = this.selectedCableId();
    this.value = this.cpcIp ? JSON.stringify(this.cpcIp()) : '';


    const options = this.bulkEditFacade.rowOptionsSignal()[cableId ?? ''];
    this.cpcOpts = options?.options.cpc;
    this.cpc = { ...this.cpcIp() } ;

    // console.log("Selected CableId", cableId);
    // console.log("CPC Input value", JSON.stringify(this.cpcIp()));
    // console.log("Cpc value", JSON.stringify(this.cpc));
    console.log("CPCOptions value", JSON.stringify(this.cpcOpts));
  }

  ngOnDestroy(): void {
    
  }

  onSave(): void {
      this.showPopup = false;
    }
  
    onCancel(): void {
      this.showPopup = false;
    }
  
}
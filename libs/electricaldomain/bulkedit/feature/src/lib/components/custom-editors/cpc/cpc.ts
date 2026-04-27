import { CommonModule } from "@angular/common";
import { Component, OnInit, OnDestroy, input } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { MatIconModule } from "@angular/material/icon";
import { MatSelectModule } from "@angular/material/select";
import { MatToolbar } from "@angular/material/toolbar";
import { MatTooltipModule } from "@angular/material/tooltip";
import { Cpc } from "@hcworkspace/electricaldomain/cable/data-access";
import { TranslocoDirective } from "@jsverse/transloco";
import { DxPopupModule, DxButtonModule } from "devextreme-angular";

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
  ],
  templateUrl: './cpc.html',
  styleUrls: ['./cpc.scss'],
})
export class CustomCpcEditorComponent implements OnInit, OnDestroy {

   //Input properties from parent component
  cellInfoIp = input.required<any>();
  cpcIp = input.required<Cpc>();
  showPopup = false;
  value: string;

  ngOnInit(): void {
    this.showPopup = true;
    this.value = this.cpcIp ? JSON.stringify(this.cpcIp) : '';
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
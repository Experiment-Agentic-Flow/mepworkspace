import { Component, EventEmitter, Input, Output, OnInit } from '@angular/core';
import { ConvertOptions } from '../../../models/convert-options-info';
import { AlertType } from '../../../../../../../shared/ui/src/lib/enums/alert-types';

@Component({
  selector: 'hcworkspace-convert-options',
  templateUrl: './convert-options.component.html',
  styleUrls: ['./convert-options.component.scss'],
})
export class ConvertOptionsComponent implements OnInit {
  @Input() data: ConvertOptions;
  @Input() visible: boolean;
  @Input() applicationTitle: string;
  @Input() componentTitle: string;
  @Input() width: number;
  @Input() height: number;
  @Input() dragEnabled: boolean;
  @Input() hideOnOutsideClick: boolean;
  @Input() showCloseButton: boolean;
  @Output() close = new EventEmitter();
  isRetain: boolean = false;
  isIgnore: boolean = false;
  alertType: string;
  showOrNotShow = false;
  showClose = false;
  btnContent: string = "";

  itemList: any[] = ["Service Type Name and Color", "Conduit ID, Conduit Number, and Conduit Filter",
    "Values of shared project parameters"]
  warningMessage: string;
  constructor() {

  }
  ngOnInit(): void {
    this.getButtonContent();
    this.showAlert();
  }
  closeWindow() {
    this.visible = false;
    this.close.emit();

  }
  savedata(event) {
    this.visible = false;
  }
  showAlert() {
    this.warningMessage = "<div><strong>Caution</strong><br/><div><span>To avoid loss of custom data parameters values, verify the custom project data is also in the destination system prior to conversion</span>";
    this.alertType = AlertType.WarningNextLine;
    this.showOrNotShow = true;
    this.showClose = false;
  }

  getButtonContent() {
    if (this.componentTitle == "Convert System") {
      this.btnContent = "Convert";
    }
    else {
      this.btnContent = "Place";
    }
  }

  onRetainValueChanged(event: any) {
    this.isRetain = event.detail;
  }
  onIgonreValueChanged(event: any) {
    this.isIgnore = event.detail;
  }
}

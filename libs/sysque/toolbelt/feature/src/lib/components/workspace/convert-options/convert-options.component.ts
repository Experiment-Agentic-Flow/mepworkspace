import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ConvertOptions } from '../../../models/convert-options-info';
import { SysqueAlertComponent } from '../.././../../../../../shared/ui/src/lib/components/sysque-alert/sysque-alert.component';


@Component({
  selector: 'hcworkspace-convert-options',
  templateUrl: './convert-options.component.html',
  styleUrls: ['./convert-options.component.scss'],
})
export class ConvertOptionsComponent {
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


  itemList: any[] = ["Service Type Name and Color", "Conduit ID, Conduit Number, and Conduit Filter",
    "Values of shared project parameters"]
  warningMessage: string;
  constructor() {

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

    this.warningMessage = "<div><b>Caution</b><div><span>To avoid loss of custom data parameters values, verify the custom project data is also in the destination system prior to conversion</span>";
    let alertComponent = new SysqueAlertComponent();
    alertComponent.message = this.warningMessage;
    alertComponent.isDissmisible = true;
    alertComponent.type = "warning";

  }

  onRetainValueChanged(event: any) {
    this.isRetain = event.detail;

  }
  onIgonreValueChanged(event: any) {
    this.isIgnore = event.detail;

  }
}

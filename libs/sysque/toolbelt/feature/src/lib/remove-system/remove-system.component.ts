import { Component, EventEmitter, Input, Output } from '@angular/core';
import { RemoveSystem } from '../models/remove-system';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';

@Component({
  selector: 'hcworkspace-remove-system',
  templateUrl: './remove-system.component.html',
  styleUrls: ['./remove-system.component.scss'],
})
export class RemoveSystemComponent {
  @Input() visible: boolean;
  @Input() button: string;
  @Input() width: number;
  @Input() height: number;
  @Input() dragEnabled: boolean;
  @Input() hideOnOutsideClick: boolean;
  @Input() showCloseButton: boolean;
  @Input() data: RemoveSystem;
  @Input() componentTitle: string;
  @Output() close = new EventEmitter();
  isCreatretButtonDisabled: boolean = true;
  systemName: string = '';
  removeSystemName: RemoveSystem;
  constructor(public messageHandler: DotNetRequestMessageService) { }

  closeWindow() {
    this.visible = false;
    this.close.emit();
  }

  removeSystem() {
    //TODO: Need to implement the logic for remove system
    const response = this.messageHandler.sendRequest('OnRemoveSystemDialogClick', [this.data.msgSystemName]);
    console.log(response);
    if (response != null) {
      this.closeWindow();
    }
  }
}







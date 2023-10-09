import { Component, OnInit, EventEmitter, Input, Output } from '@angular/core';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';
import { RemoveSystem } from '../models/remove-system';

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
  @Input() data : RemoveSystem;  
  @Input() componentTitle: string;
  @Output() close = new EventEmitter();
  isCreatretButtonDisabled: boolean = true;
  systemName: string = '';
  removeSystemName : RemoveSystem;
  constructor(public messageHandler: DotNetRequestMessageService) 
  {   }

  closeWindow() {
    this.visible = false;
    this.close.emit();    
  }

 removeSystem(){
      const requestResponse = this.messageHandler.sendRequest('OnRemoveSystemCommand', [this.data.msgSystemName]); 
  }
}







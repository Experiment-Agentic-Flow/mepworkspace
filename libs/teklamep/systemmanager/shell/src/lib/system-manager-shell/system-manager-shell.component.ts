import { Component, OnInit } from '@angular/core';
import { SystemPropertiesRecieveController } from './SystemPropertiesReceiveController';
import { ReceiveMessageHandler } from '@hcworkspace/teklamep/shared/web-browser-bridge';

@Component({
  selector: 'hcworkspace-system-manager-shell',
  templateUrl: './system-manager-shell.component.html',
  styleUrls: ['./system-manager-shell.component.scss']
})
export class SystemManagerShellComponent implements OnInit {
  constructor(receiveMessageService: ReceiveMessageHandler) {
    const recieveController = new SystemPropertiesRecieveController();
    receiveMessageService.registerController(recieveController);
  }

  ngOnInit() {}
}

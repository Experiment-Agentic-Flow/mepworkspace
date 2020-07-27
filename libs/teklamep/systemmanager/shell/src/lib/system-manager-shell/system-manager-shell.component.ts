import { Component, OnInit } from '@angular/core';
import { SystemManagerRecieveController } from './system-manager-receive.controller';
import { ReceiveMessageHandler } from '@hcworkspace/teklamep/shared/web-browser-bridge';
import { SystemManagerRequestController } from './system-manager-request.controller';

@Component({
  selector: 'hcworkspace-system-manager-shell',
  templateUrl: './system-manager-shell.component.html',
  styleUrls: ['./system-manager-shell.component.scss']
})
export class SystemManagerShellComponent implements OnInit {
  constructor(private controller: SystemManagerRequestController, receiveMessageService: ReceiveMessageHandler) {
    const recieveController = new SystemManagerRecieveController();
    receiveMessageService.registerController(recieveController);
  }

  ngOnInit() {
    const properties = this.controller.getSystemProperties();
    console.log(properties);
  }
}

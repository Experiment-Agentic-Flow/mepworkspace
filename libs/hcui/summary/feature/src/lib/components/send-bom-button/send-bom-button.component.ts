import { Component, Input } from "@angular/core";

@Component({
    selector: 'mep-send-bom-button',
    templateUrl: './send-bom-button.component.html',
    styleUrls: ['./send-bom-button.component.scss'],
  })
  export class SendBomButtonComponent  {
    @Input() isDisabled: boolean = false;
    @Input() imagePath: string;
    @Input() imageClass: string;
    @Input() text: string;
  }
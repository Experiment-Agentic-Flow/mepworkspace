import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'mep-estimate-footer',
  templateUrl: './mep-estimate-footer.component.html',
  styleUrls: ['./mep-estimate-footer.component.scss']
})
export class MepEstimateFooterComponent {

  @Input() nextButtonText: string;
  @Input() nextButtonRouterLink: string;

  @Input() actionButtonText: string;
  @Input() showActionButton = false;
  @Input() disableActionButton = true;
  @Output() actionTriggered: EventEmitter<any> = new EventEmitter();  
  
  constructor() { }

  onActionTriggered() {
    this.actionTriggered.emit();
  }
}

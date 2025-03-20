import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'mep-estimate-footer',
  templateUrl: './mep-estimate-footer.component.html',
  styleUrls: ['./mep-estimate-footer.component.scss'],
  standalone: false
})
export class MepEstimateFooterComponent {
  @Input() nextButtonText: string;
  @Input() nextButtonRouterLink: string;
  
  constructor() { }
}

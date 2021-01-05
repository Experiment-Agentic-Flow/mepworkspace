import { Component, Input } from '@angular/core';

@Component({
  selector: 'mep-estimate-footer',
  templateUrl: './mep-estimate-footer.component.html',
  styleUrls: ['./mep-estimate-footer.component.scss']
})
export class MepEstimateFooterComponent {

  @Input() buttonText: string;
  @Input() buttonRouterLink: string;

  constructor() { }
}

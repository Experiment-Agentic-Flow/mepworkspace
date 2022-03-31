import { Component, OnInit } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
// import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-views-panel',
  templateUrl: './views-panel.component.html',
  styleUrls: ['./views-panel.component.scss']
})
export class ViewsPanelComponent{

  constructor(private translocoService: TranslocoService) {
  }

  invalidViewName(): boolean {
    return false;
  }

}

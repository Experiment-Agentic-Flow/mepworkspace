import { Component, Input } from '@angular/core';
import { of, Observable } from 'rxjs';
import { NavigationService } from '../services/navigation.service';

@Component({
  selector: 'mep-estimate-setup',
  templateUrl: './estimate-setup.component.html',
  styleUrls: ['./estimate-setup.component.scss']
})
export class EstimateSetupComponent {
  menuEstimateSetupDataItems$: Observable<{ text: string, link: string, dataTest: string }[]>;
   
  constructor(public navigationService: NavigationService) {
    this.menuEstimateSetupDataItems$ = navigationService.menuEstimateSetupItems$;
  }

}
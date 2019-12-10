import { Component, Renderer2 } from '@angular/core';
import { Observable } from 'rxjs';
import { NavigationService } from '../services/navigation.service';
import { Router } from '@angular/router';

@Component({
  selector: 'mep-estimate-setup',
  templateUrl: './estimate-setup.component.html',
  styleUrls: ['./estimate-setup.component.scss']
})
export class EstimateSetupComponent {
  menuEstimateSetupDataItems$: Observable<{ text: string, link: string, dataTest: string }[]>;

  constructor(public navigationService: NavigationService, private router: Router) {
    this.menuEstimateSetupDataItems$ = navigationService.menuEstimateSetupItems$;
    }

}
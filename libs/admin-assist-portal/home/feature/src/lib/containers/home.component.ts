import { Component, OnInit } from '@angular/core';
import { StateService } from '../application-services/state.service';
import { DistributorsSummary } from '@hcworkspace/admin-assist-portal/app';

@Component({
  selector: 'mep-home',
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
  standalone: false,
})
export class HomeComponent implements OnInit {
  firstName: string = undefined;
  distributorsSummary: DistributorsSummary = undefined;
  readonly translationBaseSelector = 'home';

  constructor(private stateService: StateService) {}

  ngOnInit() { 
    this.stateService.userName$.subscribe((userName) => {
      this.firstName = userName.split(' ')[0];
    });

    this.stateService.getDistributorsSummary();

    this.stateService.isLoadDistributorsSummaryFailure$.subscribe((_) => {

    });

    this.stateService.distributorsSummary$.subscribe((summary) => {
      this.distributorsSummary = summary;
    });
  }

  onSearchClick() {
    
  }
}
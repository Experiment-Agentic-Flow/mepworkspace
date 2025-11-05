import { AfterViewInit, Component, OnInit } from '@angular/core';
import { StateService } from '../application-services/state.service';
import { DistributorsSummary } from '@hcworkspace/admin-assist-portal/app';

@Component({
  selector: 'mep-home',
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
  standalone: false,
})
export class HomeComponent implements OnInit, AfterViewInit {
  firstName: string = undefined;
  distributorsSummary: DistributorsSummary = undefined;
  readonly translationBaseSelector = 'home';
  browserData;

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

  ngAfterViewInit() {
    this.browserData = [
      { label: 'Chrome', value: 60, color: '#4CAF50' },
      { label: 'Firefox', value: 20, color: '#2196F3' },
      { label: 'Edge', value: 10, color: '#FFC107' },
      { label: 'Safari', value: 10, color: '#9C27B0' }
    ];
  }

  onSearchClick() {
    
  }

  onGoToSourcingClick() {
    
  }
}
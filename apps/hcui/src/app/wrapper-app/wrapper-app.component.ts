import { Component, OnInit } from '@angular/core';
import { LicenseFacade } from '@hcworkspace/hcui/mep-license/data-access';

@Component({
  selector: 'mep-wrapper-app',
  templateUrl: './wrapper-app.component.html',
  styleUrls: ['./wrapper-app.component.scss']
})
export class WrapperAppComponent implements OnInit {

  isNewLayout: boolean;

  constructor( private licenseFacade: LicenseFacade) {
     this.isNewLayout = true;
    // this.licenseFacade.featureNewApplicationNavigation$.pipe(take(1)).subscribe(newApplicationNavigation => this.isNewLayout = newApplicationNavigation);
  }

  ngOnInit(): void {
    throw new Error('Method not implemented.');
  }

}

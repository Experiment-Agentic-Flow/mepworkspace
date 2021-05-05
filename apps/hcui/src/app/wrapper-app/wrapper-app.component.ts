import { Component, OnInit } from '@angular/core';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { take } from 'rxjs/operators';

@Component({
  selector: 'mep-wrapper-app',
  templateUrl: './wrapper-app.component.html',
  styleUrls: ['./wrapper-app.component.scss']
})
export class WrapperAppComponent implements OnInit {

  isNewLayout: boolean;

  constructor(private licenseFacade: LicenseFacade) {
    this.licenseFacade.featureNewApplicationNavigation$.pipe(take(1)).subscribe(newApplicationNavigation => this.isNewLayout = newApplicationNavigation);
  }

  ngOnInit(): void {

  }

}

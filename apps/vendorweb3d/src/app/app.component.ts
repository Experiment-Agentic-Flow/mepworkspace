import { Component } from '@angular/core';
import { MepAuthenticateFacade } from "@hcworkspace/shared-platform-mep-authenticate-data-access";

@Component({
  selector: 'mep-root',
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent {
  title = 'vendorweb3d';

  constructor(private mepAuthenticateFacade: MepAuthenticateFacade) {
  }

  logout(){
    this.mepAuthenticateFacade.logout();
  }
}

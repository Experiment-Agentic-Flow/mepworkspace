import { Component, OnInit } from '@angular/core';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';

@Component({
  selector: 'mep-welcome',
  templateUrl: './welcome.component.html',
  styleUrls: ['./welcome.component.scss']
})
export class WelcomeComponent implements OnInit {
  title = 'ConstructionXchange';

  constructor(private mepAuthenticateFacade: MepAuthenticateFacade) {
  }
  ngOnInit(): void {

  }

  logout(){
    this.mepAuthenticateFacade.logout();
  }
}

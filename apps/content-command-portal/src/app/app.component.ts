import { Component, OnInit } from '@angular/core';
import { LoginComponent } from './login/login.component';
import { StateService } from './services/state.service';
import { IdentityService } from './services/identity.service';

@Component({
  selector: 'hcworkspace-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent implements OnInit {
  title = 'content-command-portal';

  constructor(
    public stateService: StateService,
    public identityService: IdentityService
  ) { }

  ngOnInit(): void {
    console.log('AppComponent ngOnInit');

    console.log('redirecting to TID login...');
    this.identityService.navigateToTIDLogin(window.location.pathname);
  }
}

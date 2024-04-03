import { Component, ViewEncapsulation } from '@angular/core';
import { StateService } from './services/state.service';
import { IdentityService } from './services/identity.service';
import { AuthenticationHeaderComponent } from './authentication-header/authentication-header.component';

@Component({
  selector: 'hcworkspace-nx-welcome',
  template: `
  <app-authentication-header></app-authentication-header>
  `,
  styles: [],
  encapsulation: ViewEncapsulation.None,
})
export class NxWelcomeComponent {

  constructor(
    public stateService: StateService,
    public identityService: IdentityService
  ) { }

  ngOnInit(): void {
    if (!this.stateService.isAuthenticated) {
      console.log('redirecting to TID login');
      console.log(this.stateService.isAuthenticated);
      this.identityService.navigateToTIDLogin(location.origin);
    }
  }
}

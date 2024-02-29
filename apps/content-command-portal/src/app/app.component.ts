import { Component, OnInit } from '@angular/core';
import { LoginComponent } from './login/login.component';
import { StateService } from './services/state.service';
import { IdentityService } from './services/identity.service';
import { AuthenticationHeaderComponent } from './authentication-header/authentication-header.component';

@Component({
  selector: 'hcworkspace-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent implements OnInit {
  title = 'content-command-portal';
  ngOnInit(): void {

  }

  constructor(
    public stateService: StateService,
    public identityService: IdentityService,
  ) { }


}

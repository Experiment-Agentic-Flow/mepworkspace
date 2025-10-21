import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AdminAssistPortalRoutes } from '@hcworkspace/admin-assist-portal/settings/admin-assist-portal-routes';
import { StateService } from '../application-services/state.service';

@Component({
  selector: 'mep-login',
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
  standalone: false
})
export class LoginComponent implements OnInit {
  copyrightStartYear = 2018;
  copyrightCurrentYear = new Date().getFullYear();
  tradeServiceLink: string;

  constructor(
    private router: Router, 
    private stateService: StateService
  ) {}

  ngOnInit() { 
    const isInternalUser = JSON.parse(localStorage.getItem('isInternalUser'));
    this.tradeServiceLink = `<a href="${this.stateService.tradeServiceLink}" target="_blank">Trade Service</a>`;

    if (isInternalUser === false) {
      
      window.addEventListener('load', async () => {
        document.querySelector<HTMLDialogElement>('#error-modal')?.showModal();
        localStorage.removeItem('isInternalUser');
      });
    }

    this.stateService.isAuthenticated$.subscribe((isAuthenticated) => {
      if (isAuthenticated) {
        this.router.navigate(['/', AdminAssistPortalRoutes.Home]);
      }
    });
  }

  signInClick() {
    this.router.navigate(['/', AdminAssistPortalRoutes.Transition]);
  }

  closeModal() {
    document.querySelector<HTMLDialogElement>('#error-modal')?.close();
  }
}
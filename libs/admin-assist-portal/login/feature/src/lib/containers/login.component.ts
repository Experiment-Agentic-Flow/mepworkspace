import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { Router } from '@angular/router';
import { AdminAssistPortalRoutes } from '@hcworkspace/admin-assist-portal/settings/admin-assist-portal-routes';
import { StateService } from '../application-services/state.service';
import { combineLatest } from 'rxjs';

@Component({
  selector: 'mep-login',
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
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
    combineLatest([this.stateService.isAuthenticated$, this.stateService.validAuthentication$]).subscribe(
      ([isAuthenticated, validAuthentication]) => {
        if (isAuthenticated && validAuthentication) {
          this.router.navigate(['/', AdminAssistPortalRoutes.Home]);
        }
      }
    );

    this.tradeServiceLink = this.stateService.tradeServiceUrl;
    window.addEventListener('load', () => this.showErrorModal());
  }

  signInClick() {
    this.router.navigate(['/', AdminAssistPortalRoutes.Transition]);
  }

  closeModal() {
    document.querySelector<HTMLDialogElement>('#error-modal')?.close();
  }

  showErrorModal() {
    const isInternalUser = JSON.parse(localStorage.getItem('isInternalUser')!);

    if (isInternalUser === false) {
      document.querySelector<HTMLDialogElement>('#error-modal')?.showModal();
      localStorage.removeItem('isInternalUser');
    }
  }
}

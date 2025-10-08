import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AdminAssistPortalRoutes } from '@hcworkspace/admin-assist-portal/settings/admin-assist-portal-routes';

@Component({
  selector: 'mep-login',
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
  standalone: false,
})
export class LoginComponent implements OnInit {

  copyrightStartYear = 2018;
  copyrightCurrentYear = new Date().getFullYear();

  constructor(private router: Router) {}

  ngOnInit() { }

  signInClick() {
    this.router.navigate(['/', AdminAssistPortalRoutes.home]);
  }
}
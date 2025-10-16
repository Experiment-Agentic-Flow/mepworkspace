import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AdminAssistPortalRoutes } from '@hcworkspace/admin-assist-portal/settings/admin-assist-portal-routes';

@Component({
  selector: 'mep-home',
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
  standalone: false,
})
export class HomeComponent implements OnInit {

  constructor(private router: Router) {}

  ngOnInit() { }

  onSignOutClick() {
    this.router.navigate(['/', AdminAssistPortalRoutes.login]);
  }
}
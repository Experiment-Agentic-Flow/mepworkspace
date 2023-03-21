import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';

@Component({
  selector: 'mep-add-alternate-item',
  templateUrl: './add-alternate-item.component.html',
  styleUrls: ['./add-alternate-item.component.scss']
})
export class AddAlternateItemComponent {

  constructor(private router:Router) { }
}

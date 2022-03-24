import { Component, OnInit } from '@angular/core';
import { SubscriptionsService } from '../../../../../../src/app/services/subscriptions.service';

@Component({
  selector: 'app-subscription-shell',
  templateUrl: './subscription-shell.component.html',
  styleUrls: ['./subscription-shell.component.scss']
})
export class SubscriptionShellComponent implements OnInit {

  constructor(private subscriptionsService: SubscriptionsService) { }

  ngOnInit(): void {
    this.subscriptionsService.showCloseIcons = false;
  }

}

import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { StorageService } from '../services/storage.service';

@Component({
  selector: 'app-authentication-header',
  templateUrl: './authentication-header.component.html',
  styleUrls: ['./authentication-header.component.scss'],
})

export class AuthenticationHeaderComponent implements OnInit, OnDestroy {
  customerName: string;
  private subscription: Subscription;

  constructor(
    public storageService: StorageService
    ) { }

  ngOnInit(): void {
    console.log('AUTH HEADER IS CALLED');
    // Subscribe to the customerName observable
    this.subscription = this.storageService.customerName.subscribe(name => {
      this.customerName = name;
      console.log("customer name: ", this.customerName);
    });
  }

  // Implement the ngOnDestroy lifecycle hook to unsubscribe
  ngOnDestroy(): void {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }
}

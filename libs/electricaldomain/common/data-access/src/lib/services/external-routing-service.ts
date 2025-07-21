import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { ElectricalDomainAuthService } from '../auth.services';
import { WebViewService } from '../web-view-service';

@Injectable({
  providedIn: 'root',
})
export class ExternalRoutingService {
  private webViewSubscription: Subscription | undefined;

  constructor(
    private authService: ElectricalDomainAuthService,
    private router: Router,
    private webViewService: WebViewService,    
  ) {}

  subscribeToExternalRouting() {
    this.webViewSubscription?.unsubscribe();
    this.webViewSubscription = this.webViewService.webViewMessage.subscribe((message) => {
      if (message.type.toLowerCase() === 'externalrouting') {
        // Handle the external routing message
        console.log('External routing message received:', message);
        this.navigateToExternalRoute(message.data.externalRoute);
      }
    });
  }

  private navigateToExternalRoute(route: string) {
    // Ensure the route is valid and sanitize if necessary
    if (!route || typeof route !== 'string') {
      console.error('Invalid external route:', route);
      return;
    }
    // Navigate to the external route
    console.log('Navigating to external route:', route);
    this.router.navigateByUrl(`${route}`, { skipLocationChange: true }).then(() => {
      console.log('Navigated to external route:', route);
    });
  }
}

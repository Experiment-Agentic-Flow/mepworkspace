import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { Store } from '@ngrx/store';
import { WebViewService } from '../web-view-service';
import { NavigationServiceAction } from '../common.models';
import { ProtectivedeviceSelectorNavigationService } from './protectivedevice-selector-navigation-service';
import * as ProtectivedeviceActions from '../../../../../protectivedevice/data-access/src/lib/+state/protectivedevice.actions';
@Injectable({
  providedIn: 'root',
})
export class ExternalRoutingService {
  private webViewSubscription: Subscription | undefined;

  constructor(
    private router: Router,
    private webViewService: WebViewService,
    private navigationService: ProtectivedeviceSelectorNavigationService,
    private store: Store
  ) {}

  subscribeToExternalRouting() {
    this.webViewSubscription?.unsubscribe();
    this.webViewSubscription = this.webViewService.webViewMessage.subscribe((message) => {

      if (message.type.toLowerCase() !== 'externalrouting') { return; }
      
      // Handle the external routing message
      console.log('External routing message received:', message);

      // Dispatch an action to reinitialize protective device state:
      this.store.dispatch(ProtectivedeviceActions.reinitialiseProtectiveDeviceState());

      // Reset the navigation action to 'Reload' to force a reload of the protective device if
      // the user navigates to a protection page:
      this.navigationService.action = NavigationServiceAction.Reload;

      this.navigateToExternalRoute(message.data.externalRoute);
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

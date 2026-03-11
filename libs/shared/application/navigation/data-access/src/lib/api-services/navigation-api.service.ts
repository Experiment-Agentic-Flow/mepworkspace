import { Injectable, Signal, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationApi } from '@hcworkspace/shared/application/navigation/api';
import { NavigationFacade } from '../+state/navigation.facade';

const SIDEBAR_WIDTH_EXPANDED = '229px';
const SIDEBAR_WIDTH_COLLAPSED = '56px';

@Injectable({
  providedIn: 'root',
})
export class NavigationApiService extends NavigationApi {
  private navigationFacade = inject(NavigationFacade);

  sidebarWidth: Signal<string>;

  constructor() {
    super();

    const isSidebarExpanded = toSignal(this.navigationFacade.isSidebarExpanded$, {
      initialValue: false,
    });

    this.sidebarWidth = computed(() => (isSidebarExpanded() ? SIDEBAR_WIDTH_EXPANDED : SIDEBAR_WIDTH_COLLAPSED));
  }
}

import { Signal } from '@angular/core';

/**
 * `NavigationApi` - Defines the navigation state exposed as part of the library's public interface.
 */
export abstract class NavigationApi {
  abstract sidebarWidth: Signal<string>;
}

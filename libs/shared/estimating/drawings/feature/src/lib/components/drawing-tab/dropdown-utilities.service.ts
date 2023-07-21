import { Injectable } from '@angular/core';

@Injectable()
export class DropdownUtilitiesService {
  listenToOutsideClick(getElement: () => HTMLElement, callback: () => void) {
    const listener = (ev) => {
      if (
        !getElement().contains(ev.target) &&
        (ev.target as HTMLElement).isConnected &&
        (ev.target as HTMLElement).tagName !== 'BODY'
      ) {
        callback();
      }
    };
    setTimeout(() => window.addEventListener('click', listener));
    return {
      remove: () => {
        window.removeEventListener('click', listener);
      },
    };
  }
}

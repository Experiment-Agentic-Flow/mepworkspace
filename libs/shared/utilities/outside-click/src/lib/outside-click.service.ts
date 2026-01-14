import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class OutsideClickService {
  listenToOutsideClick(getElement: () => HTMLElement, callback: () => void) {
    const listener = (ev) => {
      const element = getElement();
      if (
        !element ||
        (!element.contains(ev.target) &&
          (ev.target as HTMLElement).isConnected &&
          (ev.target as HTMLElement).tagName !== 'BODY')
      ) {
        callback();
      }
    };
    setTimeout(() => window.addEventListener('click', listener));
    return {
      remove: () => {
        setTimeout(() => window.removeEventListener('click', listener));
      },
    };
  }
}

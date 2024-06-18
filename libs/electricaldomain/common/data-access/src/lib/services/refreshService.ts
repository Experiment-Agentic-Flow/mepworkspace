import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class RefreshService {

  constructor() {
    window.onbeforeunload = () => {
      sessionStorage.setItem('isPageRefreshed', 'true');
    };
  }

  hasPageRefreshed(): boolean {
    const isPageRefreshed = sessionStorage.getItem('isPageRefreshed') === 'true';
    sessionStorage.removeItem('isPageRefreshed'); // Clear the flag after checking
    return isPageRefreshed;
  }
}
import { Injectable } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';


@Injectable({
  providedIn: 'root',
})
export class PreviousRouteService  {
  private _previousUrl: string = '';
  private _currentUrl: string = '';

  get previousUrl(): string {
    return this._previousUrl;
  }

  get currentUrl(): string {
    return this._currentUrl;
  }

  constructor(private router: Router) {
  

    console.log('current url', this._currentUrl);

    this.router.events.pipe(takeUntilDestroyed()).subscribe((event: any) => {
      if (!!event.url && event.url !== this._currentUrl){
        this._previousUrl = this._currentUrl;
        this._currentUrl = event.url;
       console.log('previous url', this._previousUrl);
      console.log('current url', this._currentUrl);
      }
     
    });
  }
}

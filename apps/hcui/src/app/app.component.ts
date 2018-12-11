import { Component, Renderer2, OnInit } from '@angular/core';
import { Store, State } from '@ngrx/store';
import { Storage, AppState } from './reducers/app.reducer';
import { filter } from 'rxjs/operators';
import { NavigationEnd, Router } from '@angular/router';
import { EstimatesFacade, Estimate } from '@hcworkspace/persist';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit {
  hideMenu = false;
  showVerticalMenu = false;
  contentMargin = {'margin-top':'100px'};
  menuData= null;
  selectedEstimate: Observable<Estimate>;


  constructor(private router: Router,
    private readonly renderer: Renderer2,
    private readonly store: Store<AppState>,
    estimatesFacade: EstimatesFacade) {

    this.selectedEstimate = estimatesFacade.selectedEstimates$;  

    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe(() => {
       this.showVerticalMenu = false;
      });
  }

  ngOnInit() {
    this.renderer.listen('window', 'storage', event => {
      this.store.dispatch(new Storage(event.key));
    });

    this.menuData = [
      //  { text: "Estimate", link: "/estimates" },
      { text: 'Drawings', link: '/drawings' },
      //{ text: "Settings", link: "/settings"  },
      { text: 'Systems', link: '/material' },
      { text: 'Takeoff', link: '/takeoff' },
      { text: 'Ticksheet', link: '/ticksheet' },
      { text: 'Closeout', link: '/closeout' },
      { text: 'Items', link: '/item' }//,
      //  { text: "Item", link: "/presentation" },
     // { text: "Account", link: "/account"  }
    ];

  }

  onCurrentRouteChanged(route){
    this.hideMenu = route === '/takeoff' ? true : false;
    if(this.hideMenu)
      this.contentMargin = {'margin-top':'50px'};
    else
      this.contentMargin = {'margin-top':'100px'};
  }

}

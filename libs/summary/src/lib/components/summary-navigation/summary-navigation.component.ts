import { Component } from "@angular/core";
import { Router, UrlTree, ActivatedRoute, ActivatedRouteSnapshot } from "@angular/router";


@Component({
  selector: 'mep-summary-nav',
  templateUrl: './summary-navigation.component.html',
})
export class SummaryNavigationComponent {

  menuData = [
    { text: 'Piping Items', link: 'summary/piping-items', dataTest : 'piping-items-link', width: '120px'},
    { text: 'Job Items, Equip., Misc.', link: 'summary/job-items', dataTest : 'job-items-link', width: '190px'}
  ];

  constructor(private router: Router, private route: ActivatedRoute) { }


  isRouteActive(): string {

    console.log(this.route.snapshot.toString());

    if (this.router.isActive(this.route.snapshot.toString(),true) || this.router.isActive((this.route.snapshot.parent || '').toString(),true)) {
      return 'active';
    }

    return ''

  }
  
}
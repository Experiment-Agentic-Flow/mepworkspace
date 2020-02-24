import { Component, OnInit } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'mep-navigation-sidebar',
  templateUrl: './navigation-sidebar.component.html',
  styleUrls: ['./navigation-sidebar.component.scss']
})
export class NavigationSidebarComponent implements OnInit {

  sidebar: any;

  constructor(private translocoService: TranslocoService) { 
    this.sidebar = translocoService.translateObject('sidebar');
  }

  ngOnInit() {
  }

}

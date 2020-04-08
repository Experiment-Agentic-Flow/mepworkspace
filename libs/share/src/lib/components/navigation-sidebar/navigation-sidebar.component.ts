import { Component, OnInit, Input } from '@angular/core';
import { NavigationElement } from '../../models/navigation-list.model';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-navigation-sidebar',
  templateUrl: './navigation-sidebar.component.html',
  styleUrls: ['./navigation-sidebar.component.scss']
})
export class NavigationSidebarComponent implements OnInit {

  @Input() navData$: Observable<NavigationElement[]>;


  constructor() { }

  ngOnInit() {
  }

}

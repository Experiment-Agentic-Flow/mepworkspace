import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { ActiveArea } from '../../../../../item-manager/src/lib/models/active-area';
import { NavigationElement } from '../../models/navigation-list.model';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-navigation-sidebar',
  templateUrl: './navigation-sidebar.component.html',
  styleUrls: ['./navigation-sidebar.component.scss']
})
export class NavigationSidebarComponent implements OnInit {

  @Input() navData$: Observable<NavigationElement[]>;
  @Output() itemSelected = new EventEmitter<ActiveArea>();


  constructor() { }

  ngOnInit() {
  }

  selectActiveArea(selectedArea: ActiveArea) {
    this.itemSelected.emit(selectedArea);
  }
}

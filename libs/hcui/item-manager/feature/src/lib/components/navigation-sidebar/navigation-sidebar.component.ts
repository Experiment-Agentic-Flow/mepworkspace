import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { AreaType, NavigationElement } from '@hcworkspace/hcui/item-manager/data-access';

@Component({
  selector: 'mep-navigation-sidebar',
  templateUrl: './navigation-sidebar.component.html',
  styleUrls: ['./navigation-sidebar.component.scss']
})
export class NavigationSidebarComponent implements OnInit {
  @Input() navData: NavigationElement[];
  @Input() browserLang: string;
  @Output() itemSelected = new EventEmitter<AreaType>();

  constructor() { }

  ngOnInit() {
  }

  selectActiveArea(selectedArea: AreaType) {
    this.itemSelected.emit(selectedArea);
  }
}

import { Component, Input, EventEmitter, Output } from '@angular/core';
import { Router } from '@angular/router';
import { Breadcrumb } from './breadcrumb.model';

@Component({
  selector: 'mep-navigation-breadcrumbs',
  templateUrl: './navigation-breadcrumbs.component.html',
  styleUrls: ['./navigation-breadcrumbs.component.scss']
})
export class NavigationBreadcrumbsComponent {
  @Input() breadcrumbList: Breadcrumb[];
  @Input() maxItemsShown: number;

  @Output() itemSelected = new EventEmitter<number>();

  constructor(private router: Router) {
    this.breadcrumbList = [];
    this.maxItemsShown = 4;
  }

  itemClicked(index) {
    const item = this.breadcrumbList[index];

    console.log('index =', index); //!!!

    this.itemSelected.emit(index);

    if (item.path) {
      this.router.navigate([item.path]);
    }
  }
}

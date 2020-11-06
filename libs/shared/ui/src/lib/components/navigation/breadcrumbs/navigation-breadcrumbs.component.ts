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

    this.itemSelected.emit(index);

    if (item.path) {
      this.router.navigate([item.path]);
    }
  }

  onMouseEnterEllipsis(e: any) {
    const ellipsisDiv = document.getElementById('breadcrumbDropdown');
    ellipsisDiv.style.left = (ellipsisDiv.parentElement.offsetLeft - 16) + 'px';
    ellipsisDiv.style.top = ellipsisDiv.parentElement.offsetTop + 28 + 'px';
  }
}

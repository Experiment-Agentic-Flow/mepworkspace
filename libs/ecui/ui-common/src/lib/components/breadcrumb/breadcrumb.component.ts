import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';
import { Router } from '@angular/router';
import { NgClass } from '@angular/common';
import { ClickOnEnterOrSpaceDirective } from '@hcworkspace/ecui/utils-common';
import { BreadcrumbItem } from './breadcrumb-item';

@Component({
  selector: 'breadcrumb',
  templateUrl: './breadcrumb.component.html',
  styleUrls: ['./breadcrumb.component.css'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [NgClass, ClickOnEnterOrSpaceDirective],
})
export class BreadcrumbComponent {
  // Possible paths:
  // Projects > $ProjectName > Estimates
  // Cost Libraries > $LibName > Edit Assembly
  // Tuples of [text, value]
  @Input() items: BreadcrumbItem[];
  // allow an optional override name for the root of the breadcrumbs
  @Input() item0TextOverride: string;
  @Output() itemClicked = new EventEmitter<any>();

  constructor(private router: Router) {}

  navigateTo(item: BreadcrumbItem) {
    const selectedIndex = this.items.indexOf(item);
    const itemsToBeRemoved: BreadcrumbItem[] = new Array();
    for (let i = selectedIndex + 1; i < this.items.length; i++) {
      itemsToBeRemoved.push(this.items[i]);
    }

    itemsToBeRemoved.forEach((element) => {
      this.items.remove(element);
    });

    if (item.isClickItem) {
      this.itemClicked.emit(item.clickEventArg);
    } else if (item.isRouteItem) {
      this.router.navigate([item.route]);
    }
  }
}

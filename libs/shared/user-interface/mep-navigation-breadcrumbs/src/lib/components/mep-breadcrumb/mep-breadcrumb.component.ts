import { Component, EventEmitter, Input, Output, ChangeDetectionStrategy } from '@angular/core';
import { Breadcrumb } from './breadcrumb.model';
import { Router } from '@angular/router';
@Component({
  selector: 'mep-breadcrumb',
  templateUrl: './mep-breadcrumb.component.html',
  styleUrls: ['./mep-breadcrumb.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class MepBreadcrumbComponent {
  @Input() breadcrumbList: Breadcrumb[];
  @Input() maxItemsShown: number;

  @Output() itemSelected = new EventEmitter<number>();
  constructor(private router: Router) {
    this.breadcrumbList = [];
    this.maxItemsShown = 4;
  }

  itemClicked(index: number) {
    const item = this.breadcrumbList[index];

    this.itemSelected.emit(index);

    if (item.path) {
      this.router.navigate([item.path]);
    }
  }
}

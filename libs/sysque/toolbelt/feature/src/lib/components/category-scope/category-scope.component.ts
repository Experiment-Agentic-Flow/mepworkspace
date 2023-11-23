import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Observable } from 'rxjs';
import { TabDescription } from 'libs/sysque/toolbelt/data-access/src/lib/domain/tab-description';
import { Item } from 'libs/sysque/toolbelt/data-access/src/lib/domain/item';

@Component({
  selector: 'hcworkspace-category-scope',
  templateUrl: './category-scope.component.html',
  styleUrls: ['./category-scope.component.scss'],
})
export class CategoryScopeComponent {
  @Input() addFittingMode: boolean;
  @Input() categoryList$: Observable<TabDescription[]>;
  @Input() fittingsList$: Observable<Item[]>;
  @Input() manageMode: boolean;
  @Input() system: string;
  @Output() categoryChanged: EventEmitter<any> = new EventEmitter<any>();

  onCategoryChanged(e: any) {
    this.categoryChanged.emit(e);
  }
}

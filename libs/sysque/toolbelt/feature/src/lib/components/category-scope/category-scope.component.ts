import { Component, Input } from '@angular/core';
import { Observable } from 'rxjs';
import { Store } from '@ngrx/store';
import { selectCategories } from '../../+state/tool-belt.selector';
import { TabDescription } from 'libs/sysque/toolbelt/data-access/src/lib/domain/tab-description';

@Component({
  selector: 'hcworkspace-category-scope',
  templateUrl: './category-scope.component.html',
  styleUrls: ['./category-scope.component.scss'],
})
export class CategoryScopeComponent {
  @Input() addFittingMode: boolean;
  @Input() categoryList$: Observable<TabDescription[]>;
  @Input() manageMode: boolean;
  categoryList: string[] = [];
  items: string[] = ["ItemImage.png", "ItemImage.png", "ItemImage.png",
  "ItemImage.png", "ItemImage.png", "ItemImage.png",
  "ItemImage.png", "ItemImage.png", "ItemImage.png",
  "ItemImage.png", "ItemImage.png", "ItemImage.png",
  "ItemImage.png", "ItemImage.png", "ItemImage.png",
  "ItemImage.png", "ItemImage.png", "ItemImage.png",
  "ItemImage.png", "ItemImage.png", "ItemImage.png",
  "ItemImage.png", "ItemImage.png", "ItemImage.png",
  ];
}

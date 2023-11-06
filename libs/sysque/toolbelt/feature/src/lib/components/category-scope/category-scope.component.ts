import { Component, Input } from '@angular/core';

@Component({
  selector: 'hcworkspace-category-scope',
  templateUrl: './category-scope.component.html',
  styleUrls: ['./category-scope.component.scss'],
})
export class CategoryScopeComponent {
  @Input() addFittingMode: boolean;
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

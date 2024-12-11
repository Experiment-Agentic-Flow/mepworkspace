import { Component, Input, OnInit } from '@angular/core';
import { VirtualProduct } from '@hcworkspace/vendorweb3d/shared/model';

@Component({
  selector: 'mep-product-item',
  templateUrl: './product-item.component.html',
  styleUrl: './product-item.component.scss'
})
export class ProductItemComponent implements OnInit {
  @Input() item: VirtualProduct;

  ngOnInit(): void {
    console.log(this.item)
  }

}

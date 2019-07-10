import { Component, OnInit } from '@angular/core';
import {
  Manufacturer,
  DataAccessMsdsService
} from '@contentselectorworkspacenew/shared/data-access-msds';

@Component({
  selector: 'contentselectorworkspacenew-tree-view',
  templateUrl: './tree-view.component.html',
  styleUrls: ['./tree-view.component.scss']
})
export class TreeViewComponent implements OnInit {
  manufacturers: Array<Manufacturer> = [];
  constructor(private readonly dataAccessMsdsService: DataAccessMsdsService) {}

  async ngOnInit() {
    const manufacturersData = await this.dataAccessMsdsService.getManufacturers();
    const productLines = await this.dataAccessMsdsService.getProductLines();
    manufacturersData.forEach(element => {
      const manufacturerEntity: Manufacturer = {
        id: element.id,
        name: element.name,
        productLineList: productLines.filter(
          m => m.manufacturerId === element.id
        )
      };

      this.manufacturers.push(manufacturerEntity);
    });
  }

  selectItem(event) {}
}

/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit } from '@angular/core';

import {
  FilterItem,
  DataAccessMsdsService,
  Manufacturer
} from '@contentselectorworkspacenew/shared/data-access-msds';
import * as util from 'libs/ps/util/src/lib/util-data';

@Component({
  selector: 'app-filters',
  templateUrl: './filters.component.html',
  styleUrls: ['./filters.component.scss']
})
export class FiltersComponent implements OnInit {
  constructor(private readonly dataService: DataAccessMsdsService) {}
  categories = new Array<string>();
  manufacturers = new Array<Manufacturer>();
  diameters = new Array<string>();

  ngOnInit() {
    this.categories = util.valvesCategories;
    const diametersSet = new Set<string>();
    console.log(this.categories[0]);
    this.dataService
      .getManufacturersAndProductLines('Piping', this.categories[0])
      .subscribe(data => {
        this.manufacturers = data;
        console.log(data);

        this.dataService
          .getDiameters(this.categories[0], this.manufacturers[0].id)
          .subscribe(data1 => {
            data1.forEach(diam => {
              diametersSet.add(
                diam['attributeSets.catalogArticle.data.Diameter1']
              );
            });
            this.diameters = Array.from(diametersSet);
            console.log(this.diameters);
          });
      });
  }
}

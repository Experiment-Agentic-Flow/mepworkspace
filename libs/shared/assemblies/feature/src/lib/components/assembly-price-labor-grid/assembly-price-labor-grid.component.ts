import { Component, ViewChild } from '@angular/core';
import { AssembliesService } from '@hcworkspace/shared/assemblies/data-access';
import { AssemblyItem } from '@hcworkspace/shared/assemblies/model';
import { createScrollOptions, MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { AssemblyPriceLaborGridConfig } from './configuration/assembly-price-labor-grid-config';

@Component({
  selector: 'mep-assembly-price-labor-grid',
  templateUrl: './assembly-price-labor-grid.component.html',
  styleUrls: ['./assembly-price-labor-grid.component.scss'],
})
export class AssemblyPriceLaborGridComponent {
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;
  gridOptions: MEPGridOptions;

  constructor(private gridConfig: AssemblyPriceLaborGridConfig, private service: AssembliesService) {
    this.setupGridOptions();
  }

  setupGridOptions(): void {
    this.gridOptions = this.gridConfig.getGridOptions();
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.toolbarOptions.items = [];
    this.gridOptions.wordWrapEnabled = true;
    this.gridOptions.scrolling = createScrollOptions({
      showScrollbar: 'onHover',
      mode: 'virtual',
      rowRenderingMode: 'virtual',
    });

    this.gridOptions.dataSource = this.calculatePriceAndLabor(this.service.getAssemblyItems());
  }

  // there does not appear to be a reason to save the total price/labor for each item at this point
  // so the individual values are used to calculate the totals
  // we have the calculation controller in the estimate item service, needs discussions if this should be used
  calculatePriceAndLabor(items: AssemblyItem[]) {
    let assemblyUnitPrice = 0;
    let assemblyUnitLabor = 0;

    for (const item of items) {
      assemblyUnitPrice += (item.price / item.priceLaborUnit) * item.quantity;
      assemblyUnitLabor += (item.labor / item.priceLaborUnit) * item.quantity;
    }

    return [
      {
        price: assemblyUnitPrice,
        labor: assemblyUnitLabor,
      },
    ];
  }
}

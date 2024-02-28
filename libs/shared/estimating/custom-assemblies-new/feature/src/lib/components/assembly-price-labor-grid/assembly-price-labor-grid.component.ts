import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { combineLatest, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

import { AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies-new/data-access';
import { AssemblyItem, TopazItem } from '@hcworkspace/shared/estimating/custom-assemblies-new/model';
import { createScrollOptions, MEPGridOptions, SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';

import { AssemblyPriceLaborGridColumnDefinition } from './configuration/assembly-price-labor-grid-column-definition';
import { AssemblyPriceLaborGridConfig } from './configuration/assembly-price-labor-grid-config';

@Component({
  selector: 'mep-assembly-price-labor-grid',
  templateUrl: './assembly-price-labor-grid.component.html',
  styleUrls: ['./assembly-price-labor-grid.component.scss'],
  providers: [AssemblyPriceLaborGridConfig, AssemblyPriceLaborGridColumnDefinition],
  standalone: true,
  imports: [
    SharedUserInterfaceMepGridModule
  ]
})
export class AssemblyPriceLaborGridComponent implements OnInit, OnDestroy {
  gridOptions: MEPGridOptions;
  selectedAssemblyId: string;
  unsubscribe$ = new Subject<void>();

  constructor(
    private gridConfig: AssemblyPriceLaborGridConfig,
    private route: ActivatedRoute,
    private assembliesFacade: AssembliesFacade,
  ) { }

  ngOnInit(): void {
    this.route.paramMap.subscribe((params: ParamMap) => {
      this.selectedAssemblyId = params.get('assemblyId');
    });

    this.setupGridOptions();
  }

  setupGridOptions(): void {
    this.gridOptions = this.gridConfig.getGridOptions();
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.toolbarOptions.items = [];
    this.gridOptions.wordWrapEnabled = true;
    this.gridOptions.onSelectionChanged = this.onSelectionChanged;
    this.gridOptions.scrolling = createScrollOptions({
      showScrollbar: 'onHover',
      mode: 'virtual',
      rowRenderingMode: 'virtual',
    });

    combineLatest([this.assembliesFacade.assemblyItems$, this.assembliesFacade.topazItems$])
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(([assemblyItems, topazItems]) => {
        this.gridOptions.dataSource = this.calculatePriceAndLabor(assemblyItems, topazItems);
      });
  }

  calculatePriceAndLabor(assemblyItems: AssemblyItem[], topazItems: TopazItem[]) {
    let assemblyUnitPrice = 0;
    let assemblyUnitLabor = 0;

    const items = assemblyItems.map((item) => ({
      ...(topazItems.find((i) => i.id === item.sourceId) ?? {}), //TODO - topaz
      ...item,
    }));

    for (const item of items) {
      assemblyUnitPrice += (item.price / (item.priceUnit)) * item.quantity;
      assemblyUnitLabor += (item.labor / (item.laborUnit)) * item.quantity;
    }

    return [
      {
        price: assemblyUnitPrice,
        labor: assemblyUnitLabor,
      },
    ];
  }

  onSelectionChanged = (e) => {
    e.component.deselectAll();
  };

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}

import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { combineLatest, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

import { AssembliesFacade } from '@hcworkspace/shared/estimating/content/assembly-library/data-access';
import { AssemblyItemUi, TopazItem } from '@hcworkspace/shared/estimating/content/assembly-library/model';
import {
  createScrollOptions,
  MEPGridOptions,
  SharedUserInterfaceMepGridModule,
} from '@hcworkspace/shared/user-interface/mep-grid';

import { AssemblyPriceLaborGridColumnDefinition } from './configuration/assembly-price-labor-grid-column-definition';
import { AssemblyPriceLaborGridConfig } from './configuration/assembly-price-labor-grid-config';

@Component({
  selector: 'mep-assembly-price-labor-grid',
  templateUrl: './assembly-price-labor-grid.component.html',
  styleUrls: ['./assembly-price-labor-grid.component.scss'],
  providers: [AssemblyPriceLaborGridConfig, AssemblyPriceLaborGridColumnDefinition],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [SharedUserInterfaceMepGridModule],
})
export class AssemblyPriceLaborGridComponent implements OnInit, OnDestroy {
  gridOptions: MEPGridOptions;
  selectedAssemblyId: string;
  unsubscribe$ = new Subject<void>();

  constructor(
    private gridConfig: AssemblyPriceLaborGridConfig,
    private route: ActivatedRoute,
    private assembliesFacade: AssembliesFacade
  ) {}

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

    combineLatest([this.assembliesFacade.assemblyItems$])
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(([assemblyItems]) => {
        this.gridOptions.dataSource = this.calculatePriceAndLabor(assemblyItems);
      });
  }

  calculatePriceAndLabor(assemblyItems: AssemblyItemUi[]) {
    let assemblyUnitPrice = 0;
    let assemblyUnitLabor = 0;

    for (const item of assemblyItems) {
      assemblyUnitPrice += (item.price / item.priceUnit) * item.quantity;
      assemblyUnitLabor += (item.labor / item.laborUnit) * item.quantity;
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

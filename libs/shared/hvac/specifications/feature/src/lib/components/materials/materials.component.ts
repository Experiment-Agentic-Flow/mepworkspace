import { Component, OnDestroy, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { HvacSpecificationsFacade } from '@hcworkspace/shared/hvac/specifications/data-access';
import { createToolbarItem, defaultCustomHtmlToolbarItem, defaultEditToolbarItem, MEPToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { of, Subject } from 'rxjs';
import { take, takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-csui-materials',
  templateUrl: './materials.component.html',
  styleUrls: ['./materials.component.scss']
})
export class MaterialsComponent implements OnInit, OnDestroy {
  @ViewChild('selectMaterial', {static: true}) selectMaterial: TemplateRef<any>;
  private readonly unsubscribe$ = new Subject();
  dataSource: any;
  toolbarItems = [];

  constructor(private readonly hvacSpecificationsFacade: HvacSpecificationsFacade) {
  }

  ngOnInit(): void {
    this.hvacSpecificationsFacade.selectedShopId$.pipe(take(1)).subscribe(shopId => {
      this.hvacSpecificationsFacade.loadMetals(shopId);
    });

    // this.dataSource = this.getMetals();

    this.hvacSpecificationsFacade.metals$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((metals) => {
        this.dataSource = metals;
    });

    this.setToolbarItems();
  }

  setToolbarItems() {
    this.toolbarItems = [
      createToolbarItem({
        ...defaultEditToolbarItem,
        disableItem$: of(true),
        // tooltipText$: of('text'),
        location: 'after',
        itemClicked: (action: MEPToolbarItem) => {
          console.log('edit clicked');
        },
      }),
      createToolbarItem({
        ...defaultCustomHtmlToolbarItem,
        htmlTemplateRef: this.selectMaterial,
        disableItem$: of(false),
        location: 'before',
        hideItem$: of(false),
        id: 'selectMaterial'
      })
    ] as MEPToolbarItem[];
  }

  ngOnDestroy(): void { //TODO needed?
    this.unsubscribe$.next();
  }
}

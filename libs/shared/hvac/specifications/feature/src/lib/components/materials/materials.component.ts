import { Component, OnDestroy, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { HvacSpecificationsFacade } from '@hcworkspace/shared/hvac/specifications/data-access';
import { Metal } from '@hcworkspace/shared/hvac/specifications/model';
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
  // update this to include non-metal materials as necessary
  dataSource: Metal[];
  toolbarItems = [];
  isSpinnerVisible = false;

  constructor(private readonly hvacSpecificationsFacade: HvacSpecificationsFacade) {
  }

  ngOnInit(): void {
    this.isSpinnerVisible = true;
    this.hvacSpecificationsFacade.selectedShopId$.pipe(take(1)).subscribe(shopId => {
      this.hvacSpecificationsFacade.loadMetals(shopId);
    });

    this.hvacSpecificationsFacade.metals$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((metals) => {
        if(metals) {
          this.isSpinnerVisible = false;
          this.dataSource = metals;
        }
    });

    this.setToolbarItems();
  }

setToolbarItems() {
    this.toolbarItems = [
      createToolbarItem({
        ...defaultEditToolbarItem,
        disableItem$: of(true),
        location: 'after'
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

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}

import { MetalReplaceRequest } from './../../../../../model/src/lib/models/metal-replace-request.model';
import { Component, OnDestroy, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { HvacSpecificationsFacade } from '@hcworkspace/shared/hvac/specifications/data-access';
import { Metal } from '@hcworkspace/shared/hvac/specifications/model';
import {
  createToolbarItem,
  defaultCustomHtmlToolbarItem,
  defaultEditToolbarItem,
  MEPToolbarItem,
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import { of, Subject, Observable, BehaviorSubject } from 'rxjs';
import { take, takeUntil } from 'rxjs/operators';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'mep-csui-materials',
  templateUrl: './materials.component.html',
  styleUrls: ['./materials.component.scss'],
})
export class MaterialsComponent implements OnInit, OnDestroy {
  @ViewChild('selectMaterial', { static: true }) selectMaterial: TemplateRef<any>;
  private readonly unsubscribe$ = new Subject();
  // update this to include non-metal materials as necessary
  dataSource: Metal[];
  toolbarItems = [];
  isSpinnerVisible = false;
  selectedItem = undefined;
  shopId: string;
  menuItemDisabled$ = new BehaviorSubject(true);

  constructor(
    private readonly hvacSpecificationsFacade: HvacSpecificationsFacade,
    private readonly translocoService: TranslocoService
  ) {}

  ngOnInit(): void {
    this.isSpinnerVisible = true;
    this.hvacSpecificationsFacade.selectedShopId$.pipe(take(1)).subscribe((shopId) => {
      this.shopId = shopId;
      this.hvacSpecificationsFacade.loadMetals(shopId);
    });

    this.hvacSpecificationsFacade.metals$.pipe(takeUntil(this.unsubscribe$)).subscribe((metals) => {
      if (metals) {
        this.isSpinnerVisible = false;
        this.dataSource = metals.sort((a, b) => a.name.localeCompare(b.name));
      }
    });

    this.setToolbarItems();
  }

  setToolbarItems(): void {
    this.toolbarItems = [
      createToolbarItem({
        ...defaultCustomHtmlToolbarItem,
        htmlTemplateRef: this.selectMaterial,
        disableItem$: of(false),
        location: 'before',
        hideItem$: of(false),
        id: 'selectMaterial',
      }),
      createToolbarItem({
        ...defaultEditToolbarItem,
        disableItem$: this.menuItemDisabled$,
        tooltipText: this.getEditItemTooltip(),
        location: 'after',
        itemClicked: (action: MEPToolbarItem) => {
          this.editMetal();
        },
      }),
    ] as MEPToolbarItem[];
  }

  editMetal() {
    const metalReplaceRequest = {shopId: this.shopId, name: this.selectedItem.name} as MetalReplaceRequest;
    this.hvacSpecificationsFacade.editMetal(this.selectedItem.metalId, metalReplaceRequest);
  }

  getEditItemTooltip(): string {
    return this.translocoService.translate('hvacSpecifications.materials.editMaterialTooltip');
  }

  // officially recommended solution to disallow deselect:
  // https://supportcenter.devexpress.com/ticket/details/t846469/treeview-how-to-prevent-unselect-for-current-selected-item
  onItemClick(event): void {
    setTimeout(() => {
      event.component.unselectAll();
      event.component.selectItem(event.itemData);
      this.selectedItem = event.itemData;
      this.hvacSpecificationsFacade.setSelectedMaterial(this.selectedItem.metalId);
      this.menuItemDisabled$.next(false);
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}

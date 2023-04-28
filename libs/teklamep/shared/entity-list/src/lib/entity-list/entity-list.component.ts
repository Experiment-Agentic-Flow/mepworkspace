/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, EventEmitter, Input, OnInit, Output, PipeTransform, ViewChild } from '@angular/core';
import CustomStore from 'devextreme/data/custom_store';
import { DxDataGridComponent } from 'devextreme-angular/ui/data-grid';
import { ScrollBarResult } from './scrollBarResult';
import { DetailProperty } from '@hcworkspace/teklamep/shared/entity-details';
import { Subject } from 'rxjs';

@Component({
  selector: 'mep-entity-list',
  templateUrl: './entity-list.component.html',
  styleUrls: ['./entity-list.component.scss'],
})
export class EntityListComponent implements OnInit {
  @Input() customPipe: PipeTransform;
  @Input() pageSize = 15;
  constructor() {}
  @ViewChild('gridContainer') dataGrid: DxDataGridComponent;
  @Input() propertiesVerticalView = true;
  @Input() propertiesMap: DetailProperty[] = [];
  @Input() noDataText: string;
  @Input() label: string;
  @Input() showLoadingScreen = false;
  @Input() entitiesUniqueIdentifierPropertyName = 'id';
  @Input() loadEntitiesCallback: () => ScrollBarResult;
  @Input() set editEntity(value: any) {
    this.dataGrid.instance.getDataSource().reload();
    this.editProduct = value;
    this.setInfiniteScrollDataSource();
    if(this.validationLoadData){
      this.validationLoadData.firstTimeEdit = true;
    }
  }
  @Input() resetListSubject = new Subject<any>();
  @Output() selectEntity = new EventEmitter<any>();
  loadingScreenSubject = new Subject<boolean>();

  readonly availableElementsDisplayedNumber = 7;
  customStore: CustomStore;
  selectedRowItem: any;
  properties: any;
  isContentAvailable = true;

  private validationLoadData: {
    firstTimeEdit: boolean;
    isNextPage: boolean;
  } = {
    firstTimeEdit: true,
    isNextPage: true,
  };
  private editProduct: any;
  private middleAditionalIndex: number;
  private readonly unknown = 'Unknown';
  private readonly selectedItemCss = 'selected-item';

  ngOnInit() {
    const halfDivider = 2;
    this.middleAditionalIndex = Math.floor(this.availableElementsDisplayedNumber / halfDivider);
    // Variable to determine which product properties are displayed for which product. Order in array determines appearance order.
    if (this.propertiesVerticalView === true) {
      this.properties = this.propertiesMap.slice(0, 4);
    } else {
      const maxNumberOfproperties = 6;
      const middleIndex =
        this.propertiesMap.length >= maxNumberOfproperties
          ? maxNumberOfproperties / halfDivider
          : this.propertiesMap.length / halfDivider;

      this.properties = [
        this.propertiesMap.slice(0, middleIndex),
        this.propertiesMap.slice(middleIndex, maxNumberOfproperties),
      ];
    }
    this.loadingScreenSubject.subscribe((value: boolean) => (this.showLoadingScreen = value));
    this.resetListSubject.subscribe(() => this.setInfiniteScrollDataSource());
    this.setInfiniteScrollDataSource();
  }

  /**
   *  Select item on row click
   */
  selectItem(event: any) {
    if (this.selectedRowItem && event.rowElement === this.selectedRowItem) {
      this.selectedRowItem.classList.remove(this.selectedItemCss);
      this.selectedRowItem = undefined;
    } else {
      if (this.selectedRowItem) {
        this.selectedRowItem.classList.remove(this.selectedItemCss);
      }
      this.selectedRowItem = event.rowElement;
      this.selectedRowItem.classList.add(this.selectedItemCss);
    }

    let selectedItem = this.selectedRowItem ? event.data : null;

    if (selectedItem && event && event.component) {
      const editProductIndex =
        Number(event.component.getRowIndexByKey(selectedItem[this.entitiesUniqueIdentifierPropertyName])) + 1;
      selectedItem = { ...selectedItem, index: editProductIndex };
    }
    console.log(selectedItem);
    this.dispatchSelectedElement(selectedItem);
  }

  /**
   * Preselect element in UI for Edit Mode
   * @param event:any
   */
  preselectElementInEditModeV2(items: any[], dataGrid: DxDataGridComponent) {
    this.selectedRowItem = null;
    if (!this.editProduct || !this.validationLoadData.firstTimeEdit || !items || !items.length) {
      return;
    }

    
    // get edit element from data grid
    let editProductIndex = items.findIndex((item) => item[this.entitiesUniqueIdentifierPropertyName] === this.editProduct[this.entitiesUniqueIdentifierPropertyName]);
    let preselectRowData = null;
    
    if (items.length > editProductIndex) {
      preselectRowData = items[editProductIndex];
    }
    
    const preselectedRow = dataGrid.instance.getRowElement(editProductIndex);
    if (!preselectedRow || !preselectedRow[0]) {
      return;
    }
    
    this.selectItem({
      rowElement: preselectedRow[0],
      component: dataGrid.instance,
      data: preselectRowData
    })
    // // add selectedItemCss class for preselect row
    // this.selectedRowItem = preselectedRow[0];
    // this.selectedRowItem.classList.add(this.selectedItemCss);

    this.validationLoadData.firstTimeEdit = false;
    // editProductIndex++;

    // // dispacth the selected element
    // this.dispatchSelectedElement({
    //   ...preselectRowData,
    //   index: editProductIndex,
    // });

    // if (editProductIndex <= this.middleAditionalIndex) {
    //   return;
    // }

    //this.scrollToCorrectPosition(event.component, preselectedRow, editProductIndex);
  }

  /**
   * Preselect element in UI for Edit Mode
   * @param event:any
   */
  preselectElementInEditMode(event: any) {
    console.log(event);
    if (!this.editProduct || !this.validationLoadData.firstTimeEdit || !event || !event.component) {
      return;
    }

    // get edit element from data grid
    let editProductIndex = event.component.getRowIndexByKey(
      this.editProduct[this.entitiesUniqueIdentifierPropertyName]
    );
    const preselectedRow = event.component.getRowElement(editProductIndex);
    let preselectRowData = null;

    const items = event.component.getDataSource().items();

    console.log(items);
    if (items.length > editProductIndex) {
      preselectRowData = items[editProductIndex];
    }

    if (!preselectedRow || !preselectedRow[0]) {
      return;
    }

    // add selectedItemCss class for preselect row
    this.selectedRowItem = preselectedRow[0];
    this.selectedRowItem.classList.add(this.selectedItemCss);

    this.validationLoadData.firstTimeEdit = false;
    editProductIndex++;

    // dispacth the selected element
    this.dispatchSelectedElement({
      ...preselectRowData,
      index: editProductIndex,
    });

    if (editProductIndex <= this.middleAditionalIndex) {
      return;
    }

    this.scrollToCorrectPosition(event.component, preselectedRow, editProductIndex);
  }

  /**
   * Scroll To Correct Position
   */
  private scrollToCorrectPosition(component: any, preselectedRow: any, editProductIndex: number) {
    const preselectedRowToScroll = component.getRowElement(editProductIndex + this.middleAditionalIndex);

    let rowToScroll = preselectedRowToScroll;
    if (!rowToScroll) {
      const lastIndex = component.getDataSource().items().length - 1;
      const lastRow = component.getRowElement(lastIndex);
      rowToScroll = lastRow ? lastRow : preselectedRow;
    }
    component.getScrollable().scrollToElement(rowToScroll);
  }

  /**
   * Dispatch selected element
   */
  private dispatchSelectedElement(selectElement: any) {
    this.selectEntity.next(selectElement);
  }

  async setInfiniteScrollDataSource() {
    if (this.dataGrid && this.dataGrid.instance) {
      this.dataGrid.instance.getScrollable()?.scrollTo(0);
    }
    this.setCustomStore(
      this.loadEntitiesCallback,
      this.editProduct,
      this.validationLoadData,
      this.middleAditionalIndex,
      this.loadingScreenSubject,
      this.entitiesUniqueIdentifierPropertyName,
      this.dataGrid,
      (eventItems: any) => this.preselectElementInEditMode({component: this.dataGrid.instance}),
      true
    );
  }

  /**
   * Set custom store
   */
  private setCustomStore(
    scrollBarLoadFunction: any,
    editProd: any,
    validationLoadData: any,
    midlleIndex: number,
    loadingScreenSubject: Subject<boolean>,
    entitiesUniqueIdentifier: string,
    dataGrid: DxDataGridComponent,
    preselectEditMode: (eventItems: any) => void,
    resetPage = false
  ) {
    this.customStore = new CustomStore({
      key: entitiesUniqueIdentifier,
      async load() {
        let entities = new Array<any>();
        let shouldLoadPage = true;
        if (resetPage) {
          loadingScreenSubject.next(true);
        }

        if (editProd && validationLoadData.firstTimeEdit) {
          let index = -1;
          while (index < 0 && validationLoadData.isNextPage) {
            const result = await scrollBarLoadFunction();
            if (!result || !result.entitiesResulted) {
              entities = [];
              shouldLoadPage = false;
              resetPage = false;
              break;
            }
            if (result && result.entitiesResulted.length > 0) {
              index = result.entitiesResulted.findIndex((entity) => {
                return entity[entitiesUniqueIdentifier] === editProd[entitiesUniqueIdentifier];
              });
            }

            entities = entities.concat(result.entitiesResulted);
            validationLoadData.isNextPage = !!result.isNextPage;

            shouldLoadPage = index >= result.entitiesResulted.length - midlleIndex;
            resetPage = false;
          }
        }

        // if the next page exists and in case of edit in some situation we need to load one more page
        if (validationLoadData.isNextPage && shouldLoadPage) {
          const result = await scrollBarLoadFunction();

          entities = !result || !result.entitiesResulted ? [] : entities.concat(result.entitiesResulted);
          validationLoadData.isNextPage = result?.isNextPage;
          resetPage = false;
        }

        this.isContentAvailable = entities.length !== 0;
        
        loadingScreenSubject.next(false);

        return entities;
      },
    });
  }

  /**
   * set image loaded status
   * @param product
   */
  setImageLoaded(product: any) {
    product.data.imageLoaded = true;
  }
}

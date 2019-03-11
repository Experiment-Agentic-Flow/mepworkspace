import { Component, OnInit, ViewChild } from "@angular/core";
import { SummaryFacade } from "../../+state/summary.facade";
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { PricedItemViewModel } from "../../models/priced-item.view-model";
import { PricedItem } from "../../models/priced-item.model";
import { UpdatablePropertyNames } from "../../+state/summary.reducer";
import { DxDataGridComponent } from "devextreme-angular";

@Component({
  selector: 'mep-priced-items',
  templateUrl: './priced-items.component.html',
})
export class PricedItemsComponent implements OnInit {

  public dataSource;
  private overlayBorderStyle = undefined;
  private overlayElement = undefined;

  @ViewChild(DxDataGridComponent) dataGrid: DxDataGridComponent

  constructor(private summaryFacade: SummaryFacade) { }

  ngOnInit(): void {

    this.summaryFacade.pricedItems$.subscribe((data) => {

      this.dataSource = new DataSource({
        store: new ArrayStore(
          {
            data: data.map(pricedItem => new PricedItemViewModel(pricedItem)),
            key: 'id',
            onUpdating: (key, update) => this.dataSourceUpdating(key, update)
          })
      });
      this.dataSource.load().done(() => { });
    });
  }

  dataSourceUpdating(key: string, update: Partial<Pick<PricedItem, UpdatablePropertyNames>>) {

    switch (Object.keys(update)[0]) {
      case 'discountMultiplier':
        {
          this.summaryFacade.updatePricedItemDiscountMultiplier(key, Object.values(update)[0]);
          break;
        }
      case 'netPrice':
        {
          this.summaryFacade.updatePricedItemNetPrice(key, Object.values(update)[0]);
        }
    }
  }

  validateDiscountMultiplier(e) {
    if (e.data.price === 0 && e.value !== '') {
      console.log('non blank when price 0');
      e.rule.message="Discount multiplier must be blank if price is 0";
      e.rule.isValid=false;
      return false;
    }

    if (e.data.price !== '0' && e.value === '') {
      console.log('blank when price not 0');
      e.rule.message = "Discount multiplier value is required";
      e.rule.isValid=false;
      return false;
    }

    const minDiscountMultiplier = 0.001;
    const maxDiscountMultiplier = 99.999;
    if (e.value < minDiscountMultiplier || e.value > maxDiscountMultiplier) {
      console.log('out of range');
      e.rule.message = `Discount multiplier must be between ${minDiscountMultiplier} and ${maxDiscountMultiplier}`
      e.rule.isValid=false;
      return false;
    }

    console.log(`value : ${e.value}`);
    e.rule.isValid = true;
    return true;
  }

  // onEditorPreparing(e) {

  //   if (e.parentType === 'dataRow') {

  //     if (this.overlayBorderStyle === undefined) {
  //       const overlayElement: HTMLElement[] = e.element.getElementsByClassName('dx-datagrid-focus-overlay');
  //       if (this.overlayBorderStyle === undefined && overlayElement.length > 0 && overlayElement[0].style.border !== 'none') {
  //         const style: CSSStyleDeclaration = getComputedStyle(overlayElement[0]);
  //         this.overlayBorderStyle = style.border;
  //         this.overlayElement = overlayElement;
  //       }
  //     }
  //     if (e.dataField === 'discountMultiplier' && e.row.data.price === 0) {

  //       if (this.overlayBorderStyle && this.overlayElement !== undefined) {
  //         this.overlayElement.style.border = 'none';
  //       }
  //       e.editorOptions.readOnly = true;
  //       e.cancel = true;
  //     }
  //     else {

  //       if (this.overlayElement && this.overlayBorderStyle) {
  //         this.overlayElement.style.border = this.overlayBorderStyle;
  //       }
  //     }
  //   }
  // }
  // onEditorPreparing(e) {

  //   if (e.parentType === 'dataRow' && e.dataField === 'discountMultiplier' && e.row.data.price === 0) {
  //     e.editorOptions.readOnly = true;
  //     e.setValue('1.0', 'N/A');
  //     e.editorOptions.disabled = true;
  //     //e.cancel = true;
  //   }
  // }

  // onFocusedCellChanging(e) {
  //   if (e) {
  //     console.log('onFocusedCellChanging');
  //     const dataGridInstance = this.dataGrid.instance;
  //     const discountMultiplierColumnIndex = dataGridInstance.columnOption('discountMultiplier', 'visibleIndex');
  //     const focussedIndex = e.columns[e.newColumnIndex].visibleIndex;
  //     console.log(e.newColumnIndex, focussedIndex, discountMultiplierColumnIndex);
  //     if (discountMultiplierColumnIndex>=0 && focussedIndex === discountMultiplierColumnIndex) {
  //       console.log("discount multiplier");
  //       if (e.rows[e.newRowIndex].data.price === 0) {
  //         console.log('price = 0');
  //         e.isHighlighted = false;
  //         e.cancel = true;
  //       }
  //     }
  //   }
  // }
}

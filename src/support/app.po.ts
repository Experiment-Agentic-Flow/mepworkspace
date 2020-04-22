/*
 * Copyright (c) Trimble Inc. All rights reserved
 */
import { browser, element, by, ElementFinder } from 'protractor';

export class AppPage {
  readonly stringEmpty = '';
  request = require('superagent');

  navigateTo(category?: string, trimbleId?: string) {
    let url = browser.baseUrl + '?';
    url += category ? 'category=' + category + '&' : this.stringEmpty;
    url += trimbleId ? 'e2etrimbleid=' + trimbleId : this.stringEmpty;
    return browser.get(url) as Promise<any>;
  }

  async sendKeyEvent(key: string) {
    await browser
      .actions()
      .sendKeys(key)
      .perform();
  }

  async clickInput(index: number) {
    await this.getTexteditorInputs()
      .get(index)
      .click();
  }

  async clickListItem(index: number) {
    await this.getItems()
      .get(index)
      .click();
  }

  getFiltersLabel(i: number) {
    return element.all(by.className('filter-label')).get(i);
  }

  getPlaceholders() {
    return element.all(by.className('dx-placeholder'));
  }

  getDropDowns() {
    return element.all(by.className('dx-dropdowneditor'));
  }

  getSelectedProductRow() {
    return element.all(by.className('dx-row selected-item'));
  }

  getCurrentDropdown() {
    return element
      .all(
        by.className(
          'dx-overlay-content dx-popup-normal dx-popup-draggable dx-resizable'
        )
      )
      .first();
  }

  getCurrentDropdownContent() {
    return this.getCurrentDropdown().element(by.className('dx-popup-content'));
  }

  getSelectedLabelText() {
    return element(by.className('selected-label'))
      .element(by.tagName('label'))
      .getText();
  }

  getSelectedLabel() {
    return element(by.className('selected-label'));
  }

  getTabTitle(i: number) {
    return element.all(by.id('tab-title')).get(i);
  }

  getTabTitleText(i: number) {
    return element
      .all(by.id('tab-title'))
      .get(i)
      .element(by.tagName('span'))
      .getText();
  }

  getOkButton() {
    return element(by.className('ok_button'));
  }
  getCancelButton() {
    return element(by.className('cancel_button'));
  }

  getNoSelectText() {
    return element(by.className('no-select-text')).getText();
  }

  getTexteditorInputs() {
    return element.all(by.className('dx-texteditor-input'));
  }

  getEmptyMessages() {
    return element.all(by.className('dx-empty-message'));
  }

  getGridContainer() {
    return element(by.id('gridContainer'));
  }

  getNoSelectionContainer() {
    return element(by.className('no-selection-container'));
  }

  getDatagridNodata() {
    return element(by.className('dx-datagrid-nodata'));
  }

  getPropertiesFromGridContainer() {
    return this.getGridContainer()
      .all(by.className('dx-row'))
      .all(by.tagName('td'));
  }

  getElementFromGridContainer() {
    return this.getGridContainer().all(by.className('dx-row'));
  }

  getNoSelectionText() {
    return this.getNoSelectionContainer()
      .element(by.className('no-select-text'))
      .getText();
  }

  getImage3DViewerContainer() {
    return element(by.className('valid-selection-container'));
  }

  getProductDetailContainer() {
    return element(by.className('product-details')).element(
      by.className('prod-container')
    );
  }

  getLabelsFromDetailArea() {
    // label-text is a specific class for property labels
    return this.getProductDetailContainer().all(by.className('label-text'));
  }

  getLabelGroupsFromDetailArea() {
    return this.getProductDetailContainer().all(
      by.className('grouped-properties')
    );
  }

  getPropertyValuesFromDetailArea() {
    // align-to-bottom is a specific class for the label values
    return this.getProductDetailContainer().all(
      by.className('align-to-bottom')
    );
  }

  getImageTabText() {
    return element
      .all(by.className('dx-tab-content'))
      .get(0)
      .element(by.tagName('span'))
      .getText();
  }

  get3DTabText() {
    return element
      .all(by.className('dx-tab-content'))
      .get(1)
      .element(by.tagName('span'))
      .getText();
  }

  getImageTab() {
    return element.all(by.className('dx-tab')).first();
  }

  get3DTab() {
    return element.all(by.className('dx-tab')).get(1);
  }

  get3DTableRow() {
    return element.all(by.css('[role="tabpanel"]')).get(3);
  }

  get3DTableCell() {
    return element
      .all(by.css('[role="tabpanel"]'))
      .get(3)
      .element(by.tagName('div'));
  }

  get3DDiv() {
    return element.all(by.id('webgl-viewer-comp')).first();
  }

  getImageFromDetailArea() {
    return element(by.className('product-details'))
      .element(by.className('row border-b-1 no-margin'))
      .element(by.tagName('img'));
  }

  getSelectBoxes() {
    return element.all(by.className('dx-selectbox'));
  }

  getSelectBoxInput(i: number) {
    return this.getSelectBoxes()
      .get(i)
      .element(by.className('dx-texteditor-input'));
  }

  getResetButtons() {
    return element.all(by.className('dx-icon-clear'));
  }

  getSearchIcons() {
    return element.all(by.css('[src="assets/search-icon.svg"]'));
  }

  getDropdowneditorIcons() {
    return element.all(by.className('dx-dropdowneditor-icon'));
  }

  getItems() {
    return element.all(by.className('dx-list-item'));
  }
  getManufacturersCheckboxes() {
    return element.all(by.className('dx-list-select-checkbox'));
  }

  getManufacturersSelectBoxOptions() {
    return element.all(by.tagName('option'));
  }

  getSelectedItems() {
    return element.all(by.className('dx-list-item-selected'));
  }

  getFocusedItems() {
    return element.all(by.className('dx-state-focused'));
  }

  getDxTagRemoveButoon() {
    return element.all(by.className('dx-tag-remove-button'));
  }

  getDxTag() {
    return element.all(by.className('dx-tag'));
  }

  getDiameterHeaders() {
    return element.all(by.className('dx-list-group-header'));
  }

  getSelectBoxSelectedValueCategories() {
    return this.getSelectBoxes().getAttribute('ng-reflect-value');
  }

  getSelectBoxSelectedValueDiameters() {
    // select box has 2 inputs, the first contains selected value
    return this.getSelectBoxes()
      .get(2)
      .all(by.tagName('input'))
      .get(0)
      .getAttribute('value');
  }

  getPlaceholderText(i: number) {
    const placeholderList = this.getPlaceholders();
    return placeholderList.get(i).getAttribute('data-dx_placeholder');
  }

  getBorderFromDetailArea() {
    return element(by.className('product-details')).element(
      by.className('border-b-1')
    );
  }

  getScrollFromDetailArea() {
    return this.getProductDetailContainer().element(
      by.className('dx-scrollable-scroll-content')
    );
  }

  getCategoryFilter() {
    return element(by.id('category'));
  }

  getManufacturersFilter() {
    return element(by.id('manufacturer'));
  }

  getDiametersFilter() {
    return element(by.id('diameter'));
  }

  getAlert() {
    return element(by.className('alert'));
  }

  getResetFiltersButton() {
    return element(by.className('reset-filters-button'));
  }

  async getVisiblesElementFromDataGrid() {
    const visibleArrayInDataGrid: ElementFinder[] = [];
    const elementsLength = await this.getElementFromGridContainer().count();
    for (let index = 0; index < elementsLength; index++) {
      const currentElement = this.getElementFromGridContainer().get(index);
      if (await currentElement.isDisplayed()) {
        visibleArrayInDataGrid.push(
          this.getElementFromGridContainer().get(index)
        );
      }
    }
    return visibleArrayInDataGrid;
  }
  // TODO :move in utils
  async getAccessToken() {
    return await this.request
      .post(
        'https://identity.trimble.com/token?grant_type=password&username=test_oh@test.test&password=Trimble2018!&scope=openid'
      )
      .send('')
      .set(
        'Authorization',
        `Basic NE80cnBVT2JfRFA0VFhpUGlNTGJNQUV3c0JjYTpMdUdGX0FRNERMZ0t4VDFuSlpKSUNEVGZlZW9h`
      )
      .set('Content-Type', 'application/x-www-form-urlencoded');
  }
}

import { Component, OnInit, Input, Output, EventEmitter, ViewChild, ElementRef } from '@angular/core';
import { FieldInfo, FieldInfoSelectionMode, FieldInfoHeaderMode, FieldInfoHeader } from './field-list.model';
import * as $ from "jquery";

@Component({
  selector: 'hcworkspace-field-list',
  templateUrl: './field-list.component.html',
  styleUrls: ['./field-list.component.scss']
})
export class FieldListComponent implements OnInit {

  @Input() keyPath: string = 'id';
  @Input() displayPath: string = 'dispayName';

  private dataSource: any;
  @Input('dataSource') set setData(values: any[]) {
    if (values && values.length > 0) {
      this.dataSource = values;
      this.getFieldInfoItems();
    }
    else {
      this.data = [];
    }
  }

  @Input() selectionMode: FieldInfoSelectionMode = FieldInfoSelectionMode.Multiple;
  @Input() headerMode: FieldInfoHeaderMode = FieldInfoHeaderMode.GroupHeader;
  @Input() sourceToItems: (values: any[]) => Array<FieldInfo>;
  @Input() searchText: string = '';
  @Input() searchTextMinLength: number = 3;
  @Output() selectedIds = new EventEmitter();
  @ViewChild('fieldContainer', { static: false }) fieldContainer: ElementRef;

  private _data: FieldInfo[] = [];
  private get data(): FieldInfo[] {
    return this._data;
  }
  private set data(value: FieldInfo[]) {
    this._data = value;
    this.categoriseDataByHeader();
  }

  categorisedData: { [headerName: string]: { data: FieldInfo[], header: FieldInfoHeader } } = {};
  categories: string[] = [];

  constructor() { }

  ngOnInit() {
  }

  private getFieldInfoItems() {
    if (this.sourceToItems) {
      this.data = this.sourceToItems(this.dataSource)
    }
    else {
      if (!this.dataSource[0][this.keyPath]) {
        console.log(`"${this.keyPath}" not found on the datasource`)
        return;
      }

      if (!this.dataSource[0][this.displayPath]) {
        console.log(`"${this.displayPath}" not found on the datasource`)
        return;
      }

      this.data = this.dataSource.map(d => {
        let fieldInfo = new FieldInfo(d);
        fieldInfo.key = d['keyPath'];
        fieldInfo.displayName = d['displayPath'];
        return fieldInfo;
      })
    }
  }

  onSelectedItem(event: Event, item: FieldInfo) {
    event.stopPropagation();
    event.preventDefault();

    if (!item.isDisabled) {
      let selectedIds: string[] = [item.key];

      if (this.selectionMode == FieldInfoSelectionMode.Multiple) {
        item.isChecked = !item.isChecked;
        selectedIds = this.data.filter(d => !d.isDisabled && d.isChecked).map(d => d.key);
      }

      this.selectedIds.emit(selectedIds);
    }
  }

  onKeyDownItem(event: KeyboardEvent, type: string = 'field', item?: FieldInfoHeader) {
    if (event.code == 'ArrowUp' || event.code == 'ArrowDown' || event.code == 'Space') {
      event.stopPropagation();
      event.preventDefault();
    }

    if (type === 'header' && item) {
      //keyCode and which are deprecated. we should try to use key and code properties.
      if (event.code == 'ArrowLeft') {
        item.isExpanded = false;
        return;
      }
      else if (event.code == 'ArrowRight') {
        item.isExpanded = true;
        return;
      }
    }

    let element = event.target as HTMLElement;
    let elements = $(this.fieldContainer.nativeElement).find('.field-row');

    if (element && elements && elements.length > 0) {
      let index = elements.index(element);

      if (event.code == 'ArrowUp') {
        index--;
        if (index < 0) {
          index = elements.length - 1;
        }

        $(elements[index]).focus();
      }
      else if (event.code == 'ArrowDown') {
        index++;
        if (index >= elements.length) {
          index = 0;
        }

        $(elements[index]).focus();
      }
    }
  }


  private categoriseDataByHeader() {
    this.categorisedData = {};
    this.categories = [];

    if (this.data && this.data.length > 0) {

      this.data.forEach(d => {
        let category = (d.headerName || '').trim();
        category = (category === '' ? 'unknown' : category);

        this.categorisedData[category] = this.categorisedData[category] || { data: [], header: new FieldInfoHeader({ headerName: d.headerName, headerIcon: d.headerIcon }) };
        this.categorisedData[category].data.push(d);
      });

      this.categories = Object.keys(this.categorisedData);
    }
  }
}

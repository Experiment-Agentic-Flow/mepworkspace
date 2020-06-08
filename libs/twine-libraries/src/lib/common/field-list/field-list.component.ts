import { Component, OnInit, Input, Output, EventEmitter, ViewChild, ElementRef, OnChanges, SimpleChange } from '@angular/core';
import { FieldInfo, FieldInfoSelectionMode, FieldInfoHeaderMode, FieldInfoHeader } from './field-list.model';
import * as $ from "jquery";
import { DisplayCategory } from "../../../../../twine-estimate/src/lib/components/estimate/spreadsheet/util/displaycategory";
import { SearchComponent } from "../search/search.component";
@Component({
  selector: 'hcworkspace-field-list',
  templateUrl: './field-list.component.html',
  styleUrls: ['./field-list.component.scss']
})
export class FieldListComponent implements OnInit, OnChanges {
/*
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
*/
  @Input() displayCategories: DisplayCategory[] = [];
  @Input() disabledMembers: string[] = [];
  @Input() selectionMode: FieldInfoSelectionMode = FieldInfoSelectionMode.Multiple;
  @Input() headerMode: FieldInfoHeaderMode = FieldInfoHeaderMode.GroupHeader;
  @Input() searchText: string = '';
  @Input() searchTextMinLength: number = 3;
  @Input() isDropdown : boolean;
  @Output() selectedIds = new EventEmitter();
  @Output() selectedItem = new EventEmitter();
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

  ngOnChanges(changes: { [propKey: string]: SimpleChange }) {
      let refreshList = false;
      for (const propName in changes) {
          if (changes.hasOwnProperty(propName)) {
              if (propName === "displayCategories" || propName === "disabledMembers") {
                  refreshList = true;
      }
      }
    }

      // if (refreshList)
      //     this.data = this.getFieldInfoFromDisplayCategories(this.displayCategories, this.disabledMembers);               
  }

  ngOnInit() {
    this.data = this.getFieldInfoFromDisplayCategories(this.displayCategories, this.disabledMembers);               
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
      this.selectedItem.emit(item);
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

  onToggleHeaderSection(event){
    event.preventDefault();
    event.stopPropagation();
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
      console.log(this.categorisedData);
  }

  private getFieldInfoFromDisplayCategories(displayCategories: DisplayCategory[], disabledMembers: string[]): FieldInfo[] {
    let fields = []
    
    displayCategories.forEach(dc => {
      dc.members.forEach(member => {
        let field = new FieldInfo();
        field.key = member[dc.memberKeyProperty];
        field.displayName = member[dc.memberNameProperty];
        field.isChecked = disabledMembers.any(dm => dm == field.key);
        field.isDisabled = field.isChecked;
        field.headerIcon = dc.iconName;
        field.headerName = dc.categoryName;
        fields.push(field);
      });
    });

    return fields
  }    

}

import {
  Component,
  Input,
  Output,
  EventEmitter,
  ViewChild,
  ElementRef,
  OnChanges,
  SimpleChange,
  ChangeDetectionStrategy,
} from '@angular/core';
import { FieldChooserFieldInfo, FieldInfoSelectionMode } from './field-chooser-field-info';
import { FieldInfoHeader, FieldInfoHeaderMode } from './field-info-header';
import $ from 'jquery';
import { DisplayCategory } from '@hcworkspace/ecui/utils-common';
import { KeyboardEventKey } from '../common/keyboard';
import { SearchPipe } from '@hcworkspace/ecui/utils-common';
import { NgTemplateOutlet, NgClass } from '@angular/common';
import { ClickOnEnterOrSpaceDirective } from '@hcworkspace/ecui/utils-common';
import { CustomCheckBoxComponent } from '../custom-checkbox/custom-checkbox.component';

@Component({
  selector: 'twineworkspace-field-list',
  templateUrl: './field-list.component.html',
  styleUrls: ['./field-list.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [NgTemplateOutlet, ClickOnEnterOrSpaceDirective, NgClass, CustomCheckBoxComponent],
})
export class FieldListComponent implements OnChanges {
  @ViewChild('fieldContainer') fieldContainer: ElementRef;
  @Input() displayCategories: DisplayCategory[] = [];
  @Input() disabledMembers: string[] = [];
  @Input() hiddenMembers: string[] = [];
  @Input() selectionMode: FieldInfoSelectionMode = FieldInfoSelectionMode.Multiple;
  @Input() headerMode: FieldInfoHeaderMode = FieldInfoHeaderMode.GroupHeader;
  @Input() searchTextMinLength = 3;
  @Input() selectAll: boolean;
  @Input() clearAll: boolean;
  @Input() selectedFields: string[];
  @Input() isExpandAll: boolean;

  @Output() selectedIds = new EventEmitter();
  @Output() selectedItem = new EventEmitter();
  @Output() searchedCount = new EventEmitter<number>();

  @Input() set searchText(value: string) {
    this.search(value);
  }
  get searchText() {
    return this._searchText;
  }
  private _searchText = '';

  private data: FieldChooserFieldInfo[] = [];

  categorisedData: {
    [headerName: string]: { data: FieldChooserFieldInfo[]; header: FieldInfoHeader; result: FieldChooserFieldInfo[] };
  } = {};
  categories: string[] = [];

  ngOnChanges(changes: { [propKey: string]: SimpleChange }) {
    let refreshList = false;
    for (const propName in changes) {
      if (propName === 'displayCategories' || propName === 'disabledMembers' || propName === 'hiddenMembers') {
        refreshList = true;
      }
    }

    if (refreshList) {
      this.data = this.getFieldInfoFromDisplayCategories(
        this.displayCategories,
        this.disabledMembers,
        this.hiddenMembers
      );
      this.categoriseDataByHeader();
    }
    if (this.selectAll && !this.clearAll) {
      this.data.forEach((d) => (d.isChecked = this.selectAll));
      const selectedIds = this.data.filter((d) => !d.isDisabled && d.isChecked).map((d) => d.key);
      this.selectedIds.emit(selectedIds);
    }
    if (this.clearAll && !this.selectAll) {
      this.data.forEach((d) => (d.isChecked = !this.clearAll));
      const selectedIds = this.data.filter((d) => !d.isDisabled && d.isChecked).map((d) => d.key);
      this.selectedFields = [];
      this.selectedIds.emit(selectedIds);
    }
    if (this.selectedFields && this.selectedFields.length > 0) {
      this.selectedFields.forEach((field) => {
        if (field) {
          let data = this.data.find((d) => d.key === field);
          if (data) {
            data.isChecked = true;
          } else if (data && this.clearAll) {
            data.isChecked = false;
          }
        }
      });
      const selectedIds = this.data.filter((d) => !d.isDisabled && d.isChecked).map((d) => d.key);
      this.selectedIds.emit(selectedIds);
    }
  }

  onSelectedItem(event: Event, item: FieldChooserFieldInfo) {
    event.stopPropagation();
    event.preventDefault();

    if (!item.isDisabled) {
      let selectedIds: string[] = [item.key];

      if (this.selectionMode === FieldInfoSelectionMode.Multiple) {
        item.isChecked = !item.isChecked;
        selectedIds = this.data.filter((d) => !d.isDisabled && d.isChecked).map((d) => d.key);
      }

      this.selectedIds.emit(selectedIds);
      this.selectedItem.emit(item);
    }
  }

  onKeyDownItem(event: KeyboardEvent, type: string = 'field', item?: FieldInfoHeader) {
    if (
      event.key === KeyboardEventKey.ArrowUp ||
      event.key === KeyboardEventKey.ArrowDown ||
      event.key === KeyboardEventKey.Space
    ) {
      event.stopPropagation();
      event.preventDefault();
    }

    if (type === 'header' && item) {
      //keyCode and which are deprecated. we should try to use key and code properties.
      if (event.key === KeyboardEventKey.ArrowLeft) {
        item.isExpanded = false;
        return;
      } else if (event.key === KeyboardEventKey.ArrowRight) {
        item.isExpanded = true;
        return;
      }
    }

    const element = event.target as HTMLElement;
    const elements = $(this.fieldContainer.nativeElement).find('.field-row');

    if (element && elements && elements.length > 0) {
      let index = elements.index(element);

      if (event.key === KeyboardEventKey.ArrowUp) {
        index--;
        if (index < 0) {
          index = elements.length - 1;
        }

        $(elements[index]).focus();
      } else if (event.key === KeyboardEventKey.ArrowDown) {
        index++;
        if (index >= elements.length) {
          index = 0;
        }
        $(elements[index]).focus();
      }
    }
  }

  onToggleHeaderSection(event) {
    event.preventDefault();
    event.stopPropagation();
  }

  private categoriseDataByHeader() {
    this.categorisedData = {};
    this.categories = [];

    if (this.data && this.data.length > 0) {
      this.data.forEach((d) => {
        let category = (d.headerName || '').trim();
        category = category === '' ? 'unknown' : category;

        this.categorisedData[category] = this.categorisedData[category] || {
          data: [],
          header: new FieldInfoHeader(d.headerName, d.headerIcon),
          result: [],
        };
        this.categorisedData[category].data.push(d);
        // Copy to result as well
        this.categorisedData[category].result.push(d);

        if (this.isExpandAll) {
          this.categorisedData[category].header.isExpanded = true;
        }
      });

      this.categories = Object.keys(this.categorisedData);
    }
  }

  private getFieldInfoFromDisplayCategories(
    displayCategories: DisplayCategory[],
    disabledMembers: string[],
    hiddenMembers: string[]
  ): FieldChooserFieldInfo[] {
    const fields = [];

    displayCategories.forEach((dc) => {
      dc.members.forEach((member) => {
        const field = new FieldChooserFieldInfo(member[dc.memberKeyProperty], member[dc.memberNameProperty]);
        if (!hiddenMembers.some((dm) => dm === field.key)) {
          field.isChecked = disabledMembers.some((dm) => dm === field.key);
          field.isDisabled = field.isChecked;
          field.headerIcon = dc.iconName;
          field.headerName = dc.categoryName;
          fields.push(field);
        }
      });
    });

    return fields;
  }

  private search(value: string) {
    this._searchText = value;
    let total = 0;
    const searchPipe = new SearchPipe();

    // Use search pipe in code
    Object.keys(this.categorisedData).forEach((key) => {
      const found = searchPipe.transform(
        this.categorisedData[key].data,
        this._searchText,
        this.searchTextMinLength,
        'displayName'
      );
      // store its findings in result
      this.categorisedData[key].result = [...found];
      total += found.length;
    });
    // and emit total
    this.searchedCount.emit(total);
  }
}

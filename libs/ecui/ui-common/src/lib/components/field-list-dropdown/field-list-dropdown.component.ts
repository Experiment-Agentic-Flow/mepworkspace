import {
  Component,
  Input,
  Output,
  ContentChild,
  TemplateRef,
  EventEmitter,
  ViewChild,
  OnInit,
  ChangeDetectionStrategy,
} from '@angular/core';
import { DisplayCategory } from '@hcworkspace/ecui/utils-common';
import { TextInputComponent } from '../textinput/textinput.component';
import { KeyboardEventKey } from '../common/keyboard';
import { FieldChooserFieldInfo, FieldInfoSelectionMode } from '../field-list/field-chooser-field-info';
import { FieldInfoHeaderMode } from '../field-list/field-info-header';
import { TextInputLogic } from '../textinput/logic/text-input-logic';
import { FieldListComponent } from '../field-list/field-list.component';
import $ from 'jquery';
import { NgClass } from '@angular/common';
import { TextInputErrorComponent } from '../textinput/text-input-error/textinput-error.component';

@Component({
  selector: 'field-list-dropdown',
  templateUrl: './field-list-dropdown.component.html',
  styleUrls: ['./../bs-dropdown/base-dropdown/base-dropdown.css', './field-list-dropdown.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [NgClass, TextInputComponent, FieldListComponent, TextInputErrorComponent],
})
export class FieldListDropdownComponent implements OnInit {
  // Need true for valid itemTemplate
  @ContentChild(TemplateRef, { static: true }) itemTemplate: TemplateRef<any>;
  @ViewChild('fieldContainer') fieldContainer: FieldListComponent;
  @ViewChild('fieldListButton') fieldListButton: TextInputComponent;

  // Required
  @Input() id: string;
  @Input() disabledMembers: string[];
  @Input() displayCategories: DisplayCategory[];

  // Optional
  @Input() placeholder: string;
  @Input() inheritBackground = false;
  @Input() disabled = false;
  @Input() width: string;
  @Input() height = '2.5em';
  @Input() menuWidth: string;

  @Output() itemSelected = new EventEmitter<any>();

  fieldSelectionMode: FieldInfoSelectionMode = FieldInfoSelectionMode.Single;
  fieldHeaderMode: FieldInfoHeaderMode = FieldInfoHeaderMode.GroupHeader;
  selectedItem: string;
  // Copied from combo-box
  focused = true;
  searchTextLogic: TextInputLogic = new TextInputLogic();

  get backgroundColor() {
    if (this.inheritBackground) {
      return 'inherit';
    } else if (this.disabled) {
      return '#F9F9FB';
    }

    return 'white';
  }

  constructor() {
    // Tell logic not to bubble error; we'll do it using our text-input-error, but still tells text-input to show error icon in template
    this.searchTextLogic.showError = false;
  }

  ngOnInit() {
    this.searchTextLogic.setInitialValue('');
  }

  onSelectedFieldItem(item: FieldChooserFieldInfo) {
    this.selectedItem = item.displayName;
    this.itemSelected.next(item);
  }

  onKeyUp(event: KeyboardEvent) {
    if (event.key === KeyboardEventKey.Enter) {
      if (this.focused) {
        const dropdown = document.getElementById(this.id + 'List');
        if (dropdown && !dropdown.classList.contains('show')) {
          dropdown.classList.add('show');
        } else if (dropdown && dropdown.classList.contains('show')) {
          dropdown.classList.remove('show');
        }
        const element = document.getElementById('searchTextInput') as HTMLElement;
        element.focus();
      }
    } else if (event.key === KeyboardEventKey.ArrowUp || event.key === KeyboardEventKey.ArrowDown) {
      if (this.focused) {
        const dropdownElements = document.getElementsByClassName('field-row');
        const dropdownElement = dropdownElements.item(0) as HTMLElement;

        if (dropdownElement) {
          dropdownElement.focus();
        }
        const element = event.target as HTMLElement;
        const elements = $(this.fieldContainer.fieldContainer.nativeElement).find('.field-row');
        if (elements && elements.length > 0) {
          let index = elements.index(element);
          index++;
          if (index === 0) {
            elements[index].focus();
          }
        }
        this.focused = false;
      }
      return;
    } else if (event.key === KeyboardEventKey.Tab) {
      this.focused = true;
      if (this.focused) {
        const element = document.getElementById(this.id);

        if (element) {
          element.focus();
        }
      }
    } else if (event.key >= '0' || event.key <= 'z') {
      const dropdown = document.getElementById(this.id + 'List');
      if (dropdown && !dropdown.classList.contains('show')) {
        dropdown.classList.add('show');
      }
    }
  }

  onFocusOut(event: FocusEvent) {
    if (
      !event ||
      !(event as FocusEvent).relatedTarget ||
      !document.getElementById(this.id).contains(event.relatedTarget as HTMLElement)
    ) {
      const dropdown = document.getElementById(this.id + 'List');
      if (dropdown && dropdown.classList.contains('show')) {
        dropdown.classList.remove('show');
        this.focused = false;
      }
    }
  }

  onSelectedFieldIds(selectedIds: string) {
    //will get the selected option string
    this.selectedItem = selectedIds;
  }

  onSearchedCount(value: number) {
    // Set error if applicable
    this.searchTextLogic.errorCode = this.searchTextLogic.hasValue && value === 0 ? 'noMatchesFound' : '';
  }

  onFocus() {
    this.focused = true;
  }
}

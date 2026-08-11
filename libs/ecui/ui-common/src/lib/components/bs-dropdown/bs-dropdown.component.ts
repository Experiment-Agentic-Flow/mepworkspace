import {
  Component,
  Input,
  ContentChild,
  TemplateRef,
  SimpleChanges,
  Output,
  EventEmitter,
  OnInit,
  OnChanges,
  ChangeDetectionStrategy,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { BaseDropdown } from './base-dropdown/base-dropdown';
import { BsBaseItem } from './base-dropdown/bs-base-item';
import { DropdownItem } from './base-dropdown/dropdown-item';
import { NgClass, NgTemplateOutlet } from '@angular/common';

// Declarative drop down menu based on Bootstrap 4 and supporting built-in types and objects with text/key properties
// Wijmo ComboBox can't be customized to use our down arrow and remove the vertical line on the left
// Note: Callers must set icon since BaseDropdown no longer does it
@Component({
  selector: 'bs-dropdown',
  templateUrl: './bs-dropdown.component.html',
  styleUrls: [
    './../buttons/text-button/text-button.css',
    './../buttons/primary-button/primary-button.component.css',
    './base-dropdown/base-dropdown.css',
    './bs-dropdown.component.css',
  ],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [NgClass, RouterLink, NgTemplateOutlet],
})
export class BsDropdownComponent extends BaseDropdown implements OnInit, OnChanges {
  @ContentChild(TemplateRef) itemTemplate: TemplateRef<any>;

  // Optional
  @Input() text: string;
  @Input() buttonClass = 'text-button primary-button';
  @Input() charIcon: string;
  @Input() isSvgIcon = false;
  @Input() allignItems = false;
  @Input() toolTipTextForButton = '';
  @Output() focus = new EventEmitter<FocusEvent>();
  @Output() blur = new EventEmitter<FocusEvent>();

  constructor(private router: Router) {
    super();
  }

  ngOnInit() {
    this.useTemplate = this.itemTemplate !== undefined;
  }

  // Its first call is before ngOnInit's
  ngOnChanges(changes: SimpleChanges) {
    if (changes.itemsSource && changes.itemsSource.currentValue) {
      this.items = BsBaseItem.sourceToItems(
        this.itemsSource,
        (text: string) => new DropdownItem(text),
        this.textPath,
        this.keyPath
      );
    }
  }

  itemClicked(item: BsBaseItem) {
    const di = item as DropdownItem;
    // Prefer url to action
    if (di.url) {
      this.router.navigate([di.url]);
    } else if (di.action) {
      // And then key
      di.action();
    } else {
      this.onItem.emit(item.key);
    }
  }

  onFocus(event: FocusEvent) {
    this.focus.emit(event);
  }

  onBlur(event: FocusEvent) {
    this.blur.emit(event);
  }
}

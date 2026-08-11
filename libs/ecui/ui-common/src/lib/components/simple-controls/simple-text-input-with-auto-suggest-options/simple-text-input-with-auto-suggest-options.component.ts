import { Component, Input, Output, EventEmitter, ElementRef, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { FieldUtils } from '@hcworkspace/ecui/utils-common';
import { JQueryEventToDomEventDirective } from '@hcworkspace/ecui/utils-common';
import { BlurBranchDirective } from '@hcworkspace/ecui/utils-common';
import { GetSuggestionsDataSourceComponent } from '../../get-suggestions-data-source/get-suggestions-data-source';
import { SelectedItemDataSourceComponent } from '../../selected-item-data-source/selected-item-data-source.component';
import { KeysDownDirective } from '@hcworkspace/ecui/utils-common';

import { ClickOnEnterOrSpaceDirective } from '@hcworkspace/ecui/utils-common';
/**
 * A simple text input control that provides a list of suggestioned options.
 */
@Component({
  selector: 'simple-text-input-with-auto-suggest-options',
  templateUrl: './simple-text-input-with-auto-suggest-options.component.html',
  styleUrls: [
    './simple-text-input-with-auto-suggest-options.component.css',
    '../../textinput/text-input-error/textinput-error.component.css',
  ],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    JQueryEventToDomEventDirective,
    BlurBranchDirective,
    GetSuggestionsDataSourceComponent,
    SelectedItemDataSourceComponent,
    KeysDownDirective,
    ClickOnEnterOrSpaceDirective,
  ],
})
export class SimpleTextInputWithAutoSuggestOptionsComponent {
  @ViewChild('input', { read: ElementRef }) input: ElementRef;

  @Input() id: string;

  /**
   * A function that is capable for formatting a provided object to a string for display.
   *
   * This formatter should handle the objects returned from the getSuggestions input.
   */
  @Input() formatter: (value: any) => string;

  /**
   * A function that receives a string and should use that string to provide a
   * collection of suggested options.
   */
  @Input() getSuggestions: (value: string) => any[];

  /**
   * If true, a box shadow is added to the input to make it appear as if it floats above the page.
   */
  @Input() isFloating: boolean;

  /**
   * Translated error message
   */
  @Input() error: string;
  @Input() placeHolder: string;
  @Input() disabled: boolean;

  /**
   * Occurs when an option is selected.
   */
  @Output() optionSelected = new EventEmitter<any>();

  leaving = false;
  hoverErrorIcon = false;

  focus(): void {
    const element = this.input.nativeElement;

    if (element) {
      element.focus();
    }
  }

  sameLocaleLowerCase(value1: string, value2: string): boolean {
    return FieldUtils.sameLocaleLowerCase(value1, value2);
  }

  // For a simple control, we really don't want to have logic like this not in the template,
  // but since Angular doesn't support lambdas in template yet, it is what it is.
  findMatch(item: any): boolean {
    return FieldUtils.sameLocaleLowerCase(this.input.nativeElement.value, this.formatter(item));
  }
}

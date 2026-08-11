import { Component, Input, ViewChild, AfterViewInit, ChangeDetectionStrategy } from '@angular/core';

import { TextInputOnInputValidatorDirective } from '@hcworkspace/ecui/utils-common';
import { TextInputOnChangeValidatorDirective } from '@hcworkspace/ecui/utils-common';

/**
 * A simple text input with optional: label, placeholder, input/change validators.
 * This input will keep focus if there is an error.
 *
 * WORK IN PROGRESS
 */
@Component({
  selector: 'simple-text-input',
  templateUrl: './simple-text-input.component.html',
  styleUrls: ['./simple-text-input.component.css'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [TextInputOnInputValidatorDirective, TextInputOnChangeValidatorDirective],
})
export class SimpleTextInputComponent {
  @Input() id: string;
  @Input() label: string;
  @Input() placeholder: string;
  @Input() changeValidator: (value: string) => string;
  @Input() inputValidator: (value: string) => string;
}

import { Component, ChangeDetectionStrategy } from '@angular/core';
import { TextButton } from '../text-button/text-button';
import { NgClass } from '@angular/common';

// Secondary button based on https://sites.google.com/trimble.com/twine-styleguide/components/buttons
@Component({
  selector: 'tertiary-button',
  templateUrl: './tertiary-button.component.html',
  styleUrls: ['./../text-button/text-button.css', './tertiary-button.component.css'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [NgClass],
})
export class TertiaryButtonComponent extends TextButton {}

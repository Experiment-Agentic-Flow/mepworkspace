import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { TextButton } from '../text-button/text-button';
import { NgClass } from '@angular/common';

// Secondary button based on https://sites.google.com/trimble.com/twine-styleguide/components/buttons
@Component({
  selector: 'secondary-button',
  templateUrl: './secondary-button.component.html',
  styleUrls: ['./../text-button/text-button.css', './secondary-button.component.css'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [NgClass],
})
export class SecondaryButtonComponent extends TextButton {
  @Input() darkGreyBgColor = false;
}

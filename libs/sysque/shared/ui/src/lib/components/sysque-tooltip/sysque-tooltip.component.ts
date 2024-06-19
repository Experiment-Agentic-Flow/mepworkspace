/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, Input } from '@angular/core';
import { TooltipItem } from 'libs/sysque/toolbelt/data-access/src/lib/domain/tooltip-item';
import { IHTMLContent, ITooltip } from './sysque-tooltip-types';

@Component({
  selector: 'sysque-tooltip',
  templateUrl: './sysque-tooltip.component.html',
  styleUrls: ['./sysque-tooltip.component.scss'],
})

export class SysqueTooltipComponent {
  @Input() tooltipData: ITooltip;

  constructor() { }

  public hasColor(tooltipItem: TooltipItem): boolean {
    return tooltipItem.header === 'Service Color' && tooltipItem.value !== '';
  }

  public getHtmlContent(tooltipItem: TooltipItem): IHTMLContent {
    const isSizesHeader = tooltipItem.header === 'Sizes';
    const isLeadLengthHeader = tooltipItem.header === 'Lead Length';
    const isBendRadiusHeader = tooltipItem.header === 'Bend Radii';
    const hasNonEmptyValue = tooltipItem.value !== null && tooltipItem.value !== '';
    const isSizeRelatedHeader = isSizesHeader || isLeadLengthHeader || isBendRadiusHeader;
    if (isSizeRelatedHeader && hasNonEmptyValue) {
      return { templateName: 'size', data: tooltipItem.valueAsArray };
    }
    else if (this.hasColor(tooltipItem)) {
      return { templateName: 'color', data: this.rgbToHex(tooltipItem.value) };
    }
    else {
      return { templateName: 'default', data: [tooltipItem.value] };
    }
  }

  public endsWith(d: string): boolean {
    if (Array.isArray(d)) {
      return;
    }
    return d.includes('*');
  }

  public slice(d: string, isLast: boolean): string {
    return isLast ? d : d + ',';
  }

  /**
   * Converts the rgb color to hex
   * @param color - the rgb color
   * @returns - the hex color
   */
  private rgbToHex(color: string): string {
    // Define the rgb pattern
    const rgbPattern = /^(\d{1,3}),(\d{1,3}),(\d{1,3})$/;
    const hexPattern = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;

    // Check if the color is already in hex format
    if (hexPattern.test(color)) {
      return color;
    }

    // Check if the rgb color is valid
    if (!rgbPattern.test(color)) {
      return null;
    }

    // Convert the rgb color to hex
    let [r, g, b] = color.split(',').map(Number);
    r = Math.max(0, Math.min(255, r));
    g = Math.max(0, Math.min(255, g));
    b = Math.max(0, Math.min(255, b));

    // Return the hex color
    return '#' + ((r << 16) | (g << 8) | b).toString(16).padStart(6, '0');
  }
}

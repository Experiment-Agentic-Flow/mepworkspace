import { Component, ChangeDetectionStrategy } from '@angular/core';

/**
 * Represents a header for a section of a page.
 * A section contains a title to the left,
 * with icon and action buttons to the right.
 *
 * The title and icon/action buttons should be included
 * as content within the section.
 *
 * Title: .section-title
 * Icon buttons: icon-button
 * Action buttons: .section-actions
 */
@Component({
  selector: 'section-header',
  templateUrl: './section-header.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./section-header.component.css'],
})
export class SectionHeaderComponent {}

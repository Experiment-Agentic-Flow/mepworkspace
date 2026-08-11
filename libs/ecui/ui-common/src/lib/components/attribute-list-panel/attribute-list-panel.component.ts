import { Component, ContentChildren, QueryList, ChangeDetectionStrategy } from '@angular/core';
import { Attribute } from './attribute.directive';

/**
 * Component used to display attributes with a label and value in a panel.
 */
@Component({
  selector: 'attribute-list-panel',
  templateUrl: './attribute-list-panel.component.html',
  styleUrls: ['./attribute-list-panel.component.css'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [],
})
export class AttributeListPanelComponent {
  @ContentChildren(Attribute) attributes: QueryList<Attribute>;
}

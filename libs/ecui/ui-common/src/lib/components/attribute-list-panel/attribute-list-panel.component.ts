import { Component, ContentChildren, QueryList, Directive, Input } from "@angular/core"


@Directive({ selector: '[attribute]' })
export class Attribute {
    @Input("attribute-name") name: string;
    @Input("attribute-value") value: string;
}

/**
 * Component used to display attributes with a label and value in a panel.
 */
@Component({
  selector: 'attribute-list-panel',
  templateUrl: './attribute-list-panel.component.html',
  styleUrls: [
    "./attribute-list-panel.component.css"
  ],
  imports: []
})
export class AttributeListPanelComponent {

    @ContentChildren(Attribute) attributes: QueryList<Attribute>;
}

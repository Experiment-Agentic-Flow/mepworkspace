import { Component, ContentChildren, QueryList, Directive, Input } from "@angular/core"

@Directive({
  // tslint:disable-next-line: directive-selector
    selector: '[attribute]',
  standalone: false
})
// tslint:disable-next-line: directive-class-suffix
export class Attribute {
    // tslint:disable-next-line: no-input-rename
    @Input("attribute-name") name: string;
    // tslint:disable-next-line: no-input-rename
    @Input("attribute-value") value: string;
}

/**
 * Component used to display attributes with a label and value in a panel.
 */
@Component({
  // tslint:disable-next-line: component-selector
    selector: 'attribute-list-panel',
    templateUrl: './attribute-list-panel.component.html',
    styleUrls: [
        "./attribute-list-panel.component.css"
    ],
  standalone: false
})
export class AttributeListPanelComponent {

    @ContentChildren(Attribute) attributes: QueryList<Attribute>;
}

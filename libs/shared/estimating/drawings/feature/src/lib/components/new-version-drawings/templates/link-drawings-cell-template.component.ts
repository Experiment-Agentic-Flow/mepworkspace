import { Component } from '@angular/core';
import { NewVersionDrawingsGridExtensionMethods } from '../configuration/new-version-drawings-grid-extension-methods';
import { BaseCellTemplateComponent } from '@hcworkspace/shared/user-interface/mep-grid';

@Component({
  selector: 'mep-link-drawings-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'linkDrawingsCellTemplate'"
      [attr.data-test-field]="cell.column.dataField"      
    >
    
      <button *ngIf="cell.data.showLinkButton" id="linkDrawingButton" class="btn btn-link" type="button" (click)="linkDrawingsClicked(cell.data)">Link</button>
    </div>
  `,
})
export class LinkDrawingsCellTemplateComponent extends BaseCellTemplateComponent{
  isGroupingApplied = false;
  extensionMethods: NewVersionDrawingsGridExtensionMethods;

  linkDrawingsClicked(e) {
    console.log('Link clicked', e);
    this.extensionMethods.linkDrawingsClicked({ data: e });
  }
}

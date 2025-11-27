import { Component } from "@angular/core";
import { StateService } from "../../application-services/state.service";
import { Router } from "@angular/router";
import { AdminAssistPortalRoutes } from '@hcworkspace/admin-assist-portal/settings/admin-assist-portal-routes';

@Component({
  selector: 'mep-actions-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'actionsTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      <modus-wc-dropdown-menu button-color="tertiary" button-size="sm" button-variant="filled" menu-offset="1" menu-placement="bottom-start" menu-size="md">
        <div slot="button">
          <modus-wc-icon name="more_vertical" size="sm"></modus-wc-icon>
        </div>

        <div slot="menu">
          <modus-wc-menu-item label="View Branch Configuration" (click)="navigateToBranchConfig(false)"></modus-wc-menu-item>
          <modus-wc-menu-item label="View Developer Branch Configuration" (click)="navigateToBranchConfig(true)"></modus-wc-menu-item>
        </div>
      </modus-wc-dropdown-menu>
    </div>
  `,
  styles: [],
  standalone: false
})
export class ActionsCellTemplateComponent {
  constructor(private stateService: StateService, private router: Router) {}

  navigateToBranchConfig(isDeveloper: boolean = false) {
    if(isDeveloper) {
      this.router.navigate(['/', AdminAssistPortalRoutes.DeveloperBranchConfig]);
    } else {
      this.router.navigate(['/', AdminAssistPortalRoutes.BranchConfig]);
    }
  }
}
import { Component, OnDestroy, OnInit } from '@angular/core';
import { of, Subject } from 'rxjs';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { TranslocoService } from '@ngneat/transloco';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { defaultCreateToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { DistributorManagementFacade } from '@hcworkspace/shared/distributor-management/data-access';
import { AddDistributorGridConfig } from './configuration/add-distributor-grid.config';
import { AddDistributorGridColumnDefinition } from './configuration/add-distributor-grid-column-definition';
import { DialogService } from '@ngneat/dialog';
import { CustomDialogComponent } from '@hcworkspace/shared/ui';

@Component({
  selector: 'mep-add-distributor',
  templateUrl: './add-distributor.component.html',
  styleUrls: ['./add-distributor.component.scss'],
  providers: [AddDistributorGridConfig, AddDistributorGridColumnDefinition],
})
export class AddDistributorComponent implements OnInit, OnDestroy {
  private unsubscribe = new Subject();
  gridOptions: MEPGridOptions;
  hasDistributors = false;
  searchCriteriaForm: FormGroup;
  distances = ['1 mile', '5 miles', '10 miles', '15 miles', 'over 20 miles'];
  industries = ['Electrical', 'Mechanical', 'Plumbing', 'H&V'];

  get zipCodeControl() {
    return this.searchCriteriaForm?.get('zipCodeFormControl');
  }

  get distanceControl() {
    return this.searchCriteriaForm?.get('distanceFormControl');
  }

  get industryControl() {
    return this.searchCriteriaForm?.get('industryFormControl');
  }

  constructor(
    private formBuilder: FormBuilder,
    private gridConfig: AddDistributorGridConfig,
    private translocoService: TranslocoService,
    private distributorManagementFacade: DistributorManagementFacade,
    private dialog: DialogService
  ) {}

  ngOnInit() {
    this.gridOptions = this.setupGridOptions();
    // this.distributorManagementFacade.loadDistributors();

    this.searchCriteriaForm = this.formBuilder.group({
      zipCodeFormControl: new FormControl(null, []),
      distanceFormControl: new FormControl(null, []),
      industryFormControl: new FormControl(null, []),
    });
  }

  ngOnDestroy() {
    this.unsubscribe.next();
  }

  onFormSubmit() {}

  private setupGridOptions(): MEPGridOptions {
    const options = this.gridConfig.getGridOptions();
    options.onToolbarPreparing = (e) =>
      (e.toolbarOptions.elementAttr = { id: 'distributorsGridToolbar', class: 'mep-toolbar' });
    options.toolbarOptions.visible = true;
    options.toolbarOptions.items = [
      {
        ...defaultCreateToolbarItem,
        text: this.translocoService.translateObject('distributorManagement.addDistributors.addConnection'),
        id: 'addConnection',
        // Tooltip will need to be changed depending on grid row selection (once data is loaded)...
        tooltipText$: of(this.translocoService.translateObject('distributorManagement.addDistributors.addConnectionDisabledTooltip')),
        itemClicked: (e) => {
          this.dialog.open(CustomDialogComponent, {
            enableClose: false,
            width: '400px',
            height: '100px',
            minHeight: '100px',
            data: {
              title: 'Request Distributor Connection',
              hideButtons: true,
            },
          });
        },
      },
    ];

    options.editing.allowUpdating = false;

    return options;
  }
}

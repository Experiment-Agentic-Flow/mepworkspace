import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { BehaviorSubject, Subject } from 'rxjs';
import { map, take, takeUntil } from 'rxjs/operators';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { TranslocoService } from '@ngneat/transloco';
import { DialogService } from '@ngneat/dialog';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { defaultCreateToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { DistributorManagementFacade } from '@hcworkspace/shared/distributor-management/data-access';
import { AddDistributorGridConfig } from './configuration/add-distributor-grid.config';
import { AddDistributorGridColumnDefinition } from './configuration/add-distributor-grid-column-definition';
import { RequestConnectionDialogComponent } from '../request-connection-dialog/request-connection-dialog.component';
import { Distributor, DistributorStatus } from '@hcworkspace/shared/distributor-management/model';

@Component({
  selector: 'mep-add-distributor',
  templateUrl: './add-distributor.component.html',
  styleUrls: ['./add-distributor.component.scss'],
  providers: [AddDistributorGridConfig, AddDistributorGridColumnDefinition],
})
export class AddDistributorComponent implements OnInit, OnDestroy {
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;

  private unsubscribe$ = new Subject();
  private selectedRows$ = new BehaviorSubject<Distributor[]>([]);
  gridOptions: MEPGridOptions;
  showBusy = false;
  searchPerformed = false;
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

  get searchDisabled() {
    return this.searchCriteriaForm.invalid;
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

    this.searchCriteriaForm = this.formBuilder.group({
      zipCodeFormControl: new FormControl(null, [Validators.required]),
      distanceFormControl: new FormControl(null, [Validators.required]),
      industryFormControl: new FormControl(null, [Validators.required]),
    });

    this.distributorManagementFacade.searchedDistributors$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((distributors) => {
        this.showBusy = false;
        this.gridOptions.dataSource = distributors;
        if (distributors !== undefined) {
          this.mepGrid.dxGrid.noDataText = this.translocoService.translateObject(
            'distributorManagement.addDistributors.noResultsText'
          );
        }
      });

    this.distributorManagementFacade.isSubmitConnectionRequestSuccess$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((flag) => {
        if (flag) {
          this.searchPerformed = true;
        }
      });
  }

  onFormSubmit() {
    this.searchPerformed = true;
    this.showBusy = true;
    this.mepGrid.dxGrid.noDataText = '';
    this.distributorManagementFacade.searchDistributors(
      this.zipCodeControl.value,
      this.convertRadiusToMiles(this.distanceControl.value),
      this.industryControl.value
    );
  }

  private setupGridOptions(): MEPGridOptions {
    const options = this.gridConfig.getGridOptions();
    options.loadPanel = { enabled: false };
    options.onSelectionChanged = (e: { selectedRowsData: Distributor[] }) => {
      this.selectedRows$.next(e.selectedRowsData);
    };
    options.onToolbarPreparing = (e) =>
      (e.toolbarOptions.elementAttr = { id: 'distributorsGridToolbar', class: 'mep-toolbar' });
    options.toolbarOptions.visible = true;
    options.toolbarOptions.items = [
      {
        ...defaultCreateToolbarItem,
        text: this.translocoService.translateObject('distributorManagement.addDistributors.addConnection'),
        id: 'addConnection',
        tooltipText$: this.selectedRows$.pipe(
          map((rows) =>
            rows.length > 0
              ? this.translocoService.translateObject('distributorManagement.addDistributors.addConnection')
              : this.translocoService.translateObject(
                  'distributorManagement.addDistributors.addConnectionDisabledTooltip'
                )
          )
        ),
        disableItem$: this.selectedRows$.pipe(
          map((rows) => {
            return rows.length === 0 || rows[0].status !== DistributorStatus.Available;
          })
        ),
        itemClicked: (e) => {
          this.selectedRows$.pipe(take(1)).subscribe((distributor) => {
            this.dialog.open(RequestConnectionDialogComponent, {
              width: 353,
              closeButton: false,
              enableClose: false,
              data: { distributor: distributor[0] },
            });
          });
        },
      },
    ];

    options.editing.allowUpdating = false;
    options.scrolling.showScrollbar = 'onHover';

    return options;
  }

  convertRadiusToMiles(radiusSelected: string) {
    switch (radiusSelected) {
      case '1 mile':
        return '1';
      case '5 miles':
        return '5';
      case '10 miles':
        return '10';
      case '15 miles':
        return '15';
    }
    return '-1';
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}

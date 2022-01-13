import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { BehaviorSubject, Subject } from 'rxjs';
import { map, take, tap } from 'rxjs/operators';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { TranslocoService } from '@ngneat/transloco';
import { DialogService } from '@ngneat/dialog';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { defaultCreateToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { AddDistributorGridConfig } from './configuration/add-distributor-grid.config';
import { AddDistributorGridColumnDefinition } from './configuration/add-distributor-grid-column-definition';
import { RequestConnectionDialogComponent } from '../request-connection-dialog/request-connection-dialog.component';
import {
  Distributor,
  DistributorDistance,
  DistributorStatus,
  Paginated,
  SearchedDistributor,
} from '@hcworkspace/shared/content/distributor/management/model';
import CustomStore from 'devextreme/data/custom_store';
import { DistributorManagementService } from '@hcworkspace/shared/content/distributor/management/data-access';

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
  searchCriteriaForm: FormGroup;
  industries: { industryKey: string; industryValue: any }[];
  distances: DistributorDistance[] = [
    { description: '1 mile', distance: 1609 },
    { description: '5 miles', distance: 8047 },
    { description: '10 miles', distance: 16093 },
    { description: '15 miles', distance: 24140 },
    { description: 'over 20 miles', distance: 100000 },
  ];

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
    private dialog: DialogService,
    private distributorManagementService: DistributorManagementService
  ) {}

  ngOnInit() {
    this.loadIndustries();
    this.gridOptions = this.setupGridOptions();
    this.searchCriteriaForm = this.formBuilder.group({
      zipCodeFormControl: new FormControl(null, [Validators.required, Validators.minLength(5)]),
      distanceFormControl: new FormControl(null, [Validators.required]),
      industryFormControl: new FormControl(null, [Validators.required]),
    });
  }

  onFormSubmit() {
    this.showBusy = true;
    this.setUpDatasource();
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
            rows.length > 0 && rows[0].status === DistributorStatus.Available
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

    options.noDataInfoGraphic = {
      imageSrc: 'assets/images/beginYourSearch.svg',
      title: this.translocoService.translateObject('distributorManagement.addDistributors.beginYourSearchTextTitle'),
      message: this.translocoService.translateObject(
        'distributorManagement.addDistributors.beginYourSearchTextMessage'
      ),
      showOnlyOnInitialLoad: true,
    };

    options.noDataText = this.translocoService.translateObject('distributorManagement.addDistributors.noResultsText');

    options.remoteOperations = true;
    options.scrolling.rowRenderingMode = 'virtual';
    options.scrolling.mode = 'virtual';
    options.paging.pageSize = 20;
    return options;
  }

  private loadIndustries() {
    this.industries = [
      {
        industryKey: 'M',
        industryValue: this.translocoService.translateObject(
          'distributorManagement.addDistributors.industries.Mechanical'
        ),
      },
      {
        industryKey: 'P',
        industryValue: this.translocoService.translateObject(
          'distributorManagement.addDistributors.industries.Plumbing'
        ),
      },
      {
        industryKey: 'E',
        industryValue: this.translocoService.translateObject(
          'distributorManagement.addDistributors.industries.Electrical'
        ),
      },
    ];
  }

  private setUpDatasource() {
    const customStore = new CustomStore({
      load: this.loadDistributors,
    });
    this.gridOptions.dataSource = customStore as any;
  }

  loadDistributors = (loadOptions): Promise<any> => {
    const pageNumber = loadOptions['skip'] === 0 ? 1 : loadOptions['skip'] / loadOptions['take'] + 1;
    const pageSize = loadOptions['take'];
    return this.distributorManagementService
      .searchDistributors(
        this.zipCodeControl.value,
        this.distanceControl.value.distance,
        [this.industryControl.value.industryKey],
        pageNumber,
        pageSize
      )
      .pipe(
        tap(() => (this.showBusy = false)),
        map(
          (pageResult) =>
            <Paginated<SearchedDistributor>>{
              ...pageResult,
              items: [...pageResult.items].map(
                (distributor) => <SearchedDistributor>{ ...distributor, status: 'Available' }
              ),
            }
        )
      )
      .toPromise()
      .then((response: any) => {
        return {
          data: response.items,
          totalCount: response.totalItems,
        };
      })
      .catch((error) => {
        this.showBusy = false;
        return {
          data: [],
          totalCount: 0,
        };
      });
  };
  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}

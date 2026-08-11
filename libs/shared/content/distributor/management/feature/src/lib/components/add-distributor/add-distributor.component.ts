import { Component, OnDestroy, OnInit, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject, Subject } from 'rxjs';
import { map, take, tap, filter, switchMap, takeUntil } from 'rxjs/operators';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { TranslocoService } from '@jsverse/transloco';
import { DialogService } from '@ngneat/dialog';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import {
  defaultCreateToolbarItem,
  defaultCustomButtonToolbarItem,
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import { AddDistributorGridConfig } from './configuration/add-distributor-grid.config';
import { AddDistributorGridColumnDefinition } from './configuration/add-distributor-grid-column-definition';
import { RequestConnectionDialogComponent } from '../request-connection-dialog/request-connection-dialog.component';
import {
  DistributorDistance,
  DistributorIndustry,
  RelationshipStatus,
  Paginated,
  SearchedDistributor,
} from '@hcworkspace/shared/content/distributor/management/model';
import CustomStore from 'devextreme/data/custom_store';
import { featureScopeName } from '../../transloco.scope';
import { DistributorService } from '@hcworkspace/shared/content/distributor/management/data-access';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';

@Component({
  selector: 'mep-add-distributor',
  templateUrl: './add-distributor.component.html',
  styleUrls: ['./add-distributor.component.scss'],
  providers: [AddDistributorGridConfig, AddDistributorGridColumnDefinition],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class AddDistributorComponent implements OnInit, OnDestroy {
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;

  private unsubscribe$ = new Subject<void>();
  private selectedRows$ = new BehaviorSubject<SearchedDistributor[]>([]);
  gridOptions: MEPGridOptions;
  showBusy = false;
  searchCriteriaForm: FormGroup;
  industries: { industryKey: string; industryValue: any }[];
  distances: DistributorDistance[] = [
    { description: this.translocoService.translate(`${featureScopeName}.addDistributors.within1Mile`), distance: 1609 },
    {
      description: this.translocoService.translate(`${featureScopeName}.addDistributors.within5Miles`),
      distance: 8047,
    },
    {
      description: this.translocoService.translate(`${featureScopeName}.addDistributors.within10Miles`),
      distance: 16093,
    },
    {
      description: this.translocoService.translate(`${featureScopeName}.addDistributors.within15Miles`),
      distance: 24140,
    },
    {
      description: this.translocoService.translate(`${featureScopeName}.addDistributors.within20Miles`),
      distance: 32187,
    },
    {
      description: this.translocoService.translate(`${featureScopeName}.addDistributors.within50Miles`),
      distance: 80467,
    },
    {
      description: this.translocoService.translate(`${featureScopeName}.addDistributors.within100Miles`),
      distance: 160934,
    },
    {
      description: this.translocoService.translate(`${featureScopeName}.addDistributors.within150Miles`),
      distance: 241402,
    },
    {
      description: this.translocoService.translate(`${featureScopeName}.addDistributors.within200Miles`),
      distance: 321869,
    },
    {
      description: this.translocoService.translate(`${featureScopeName}.addDistributors.within350Miles`),
      distance: 563270,
    },
    {
      description: this.translocoService.translate(`${featureScopeName}.addDistributors.within500Miles`),
      distance: 804672,
    },
  ];

  private countryCode = '';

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
    private distributorService: DistributorService,
    private router: Router,
    private applicationSettingsApi: ApplicationSettingsApi
  ) {}

  ngOnInit() {
    this.industries = Object.entries(DistributorIndustry).map(([key, value]) => ({
      industryKey: key,
      industryValue: this.translocoService.translateObject(`distributorManagement.addDistributors.industries.${value}`),
    }));
    this.gridOptions = this.setupGridOptions();
    this.searchCriteriaForm = this.formBuilder.group({
      zipCodeFormControl: new FormControl(null, [Validators.required, Validators.minLength(5)]),
      distanceFormControl: new FormControl(null, [Validators.required]),
      industryFormControl: new FormControl(null, [Validators.required]),
    });
    this.applicationSettingsApi.countryCode$.pipe(take(1)).subscribe((countryCode) => {
      this.countryCode = countryCode;
    });
  }

  onFormSubmit() {
    this.showBusy = true;
    this.setupDatasource();
  }

  loadDistributors = (loadOptions): Promise<any> => {
    const pageNumber = loadOptions['skip'] === 0 ? 1 : Math.floor(loadOptions['skip'] / loadOptions['take'] + 1);
    const pageSize = loadOptions['take'];
    return this.distributorService
      .searchDistributors(
        this.countryCode,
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
        ),
        takeUntil(this.unsubscribe$)
      )
      .toPromise()
      .then((response: any) => {
        return {
          data: response.items,
          totalCount: response.totalItems,
        };
      })
      .catch(() => {
        this.showBusy = false;
        return { data: [], totalCount: 0 };
      });
  };

  private setupGridOptions(): MEPGridOptions {
    const options = this.gridConfig.getGridOptions();
    options.loadPanel = { enabled: false };
    options.onSelectionChanged = (e: { selectedRowsData: SearchedDistributor[] }) => {
      this.selectedRows$.next(e.selectedRowsData);
    };
    options.toolbarOptions.elementAttr = { id: 'distributorsGridToolbar', class: 'mep-toolbar' };
    options.toolbarOptions.visible = true;
    options.toolbarOptions.items = [
      {
        ...defaultCustomButtonToolbarItem,
        id: 'recommendSupplier',
        itemClicked: () => {
          this.onRecommendSupplierClicked();
        },
        templateCssClass: 'theme-button-outline',
        text: this.translocoService.translate('distributorManagement.addDistributors.recommendSupplier'),
      },
      {
        ...defaultCreateToolbarItem,
        text: this.translocoService.translateObject('distributorManagement.addDistributors.addConnection'),
        id: 'addConnection',
        tooltipText$: this.selectedRows$.pipe(
          map((rows) =>
            rows.length > 0 && rows[0].status === RelationshipStatus.Available
              ? this.translocoService.translateObject('distributorManagement.addDistributors.addConnection')
              : this.translocoService.translateObject(
                  'distributorManagement.addDistributors.addConnectionDisabledTooltip'
                )
          ),
          takeUntil(this.unsubscribe$)
        ),
        disableItem$: this.selectedRows$.pipe(
          map((rows) => {
            return rows.length === 0 || rows[0].status !== RelationshipStatus.Available;
          }),
          takeUntil(this.unsubscribe$)
        ),
        itemClicked: (e) => this.onAddConnectionButtonClicked(),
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
    options.paging.pageSize = 100;
    return options;
  }

  private setupDatasource() {
    const customStore = new CustomStore({
      load: this.loadDistributors,
    });
    this.gridOptions.dataSource = customStore as any;
  }

  private onAddConnectionButtonClicked() {
    this.selectedRows$
      .pipe(
        switchMap((distributor) => {
          const requestDialogue = this.dialog.open(RequestConnectionDialogComponent, {
            width: 353,
            closeButton: false,
            enableClose: false,
            data: { distributor: distributor[0] },
          });
          return requestDialogue.afterClosed$;
        }),
        take(1),
        filter((success) => success),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(() => {
        this.mepGrid.dxGrid?.instance.refresh();
      });
  }

  private onRecommendSupplierClicked() {
    this.router.navigate(['/mydistributors', 'recommendSupplier']);
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}

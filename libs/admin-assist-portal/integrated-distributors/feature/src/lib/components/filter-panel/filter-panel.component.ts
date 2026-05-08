import { Component, EventEmitter, Input, OnDestroy, OnInit } from "@angular/core";
import { map, startWith, Subject, takeUntil } from "rxjs";
import { StateService } from "../../application-services/state.service";
import { IntegratedDistributorsFilters } from "@hcworkspace/admin-assist-portal/app";
import { FormArray, FormBuilder, FormGroup } from "@angular/forms";
import { TranslocoService } from "@jsverse/transloco";
import { IntegratedDistributorsTranslocoLoadService } from "../../services/integrated-distributors-transloco-load.service";
import { FilterTypePipe } from "@hcworkspace/admin-assist-portal/shared/feature";
import { DatePipe } from "@angular/common";

@Component({
  selector: 'mep-filter-panel',
  templateUrl: './filter-panel.component.html',
  styleUrl: './filter-panel.component.scss',
  standalone: false
})
export class FilterPanelComponent implements OnInit, OnDestroy {
  @Input() openModalEvent:EventEmitter<void> = new EventEmitter();

  private unsubscribe$ = new Subject<void>();
  readonly translationBaseSelector = 'integratedDistributors.filterPanel';

  filterForm: FormGroup;
  isOpen: boolean = false;
  filters: IntegratedDistributorsFilters | null = null;
  filterOptions: { id: string, label: string }[] = [];

  get activeFilters() {
    return this.filterForm.get('activeFilters') as FormArray;
  }

  constructor(private stateService: StateService,
    private translocoService: TranslocoService,
    private formBuilder: FormBuilder,
    private filterTypePipe: FilterTypePipe,
    private dateTimePipe: DatePipe,
    private integratedDistributorsTranslocoLoadService: IntegratedDistributorsTranslocoLoadService
  ) {
    this.filterForm = this.formBuilder.group({
      activeFilters: this.formBuilder.array([])
    });
  }

  ngOnInit(): void {
    this.integratedDistributorsTranslocoLoadService.isTranslationLoaded$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.setupFilterOptions();
      this.addFilter();
    });

    this.openModalEvent.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.isOpen = true;
    });

    this.stateService.integratedDistributorsFilters$.pipe(takeUntil(this.unsubscribe$)).subscribe(filters => {
      this.filters = filters;
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }

  setupFilterOptions() {
    const keys = Object.keys(IntegratedDistributorsFilters.types).filter(key => key !== 'generalCompanyFilter');

    this.filterOptions = keys.map(key => ({
      id: key,
      label: this.translocoService.translate(`integratedDistributors.grid.${key}`)
    })).sort((a, b) => a.label.localeCompare(b.label));
  }

  onPanelCloseClicked() {
    this.isOpen = false;
  }

  onResetClick() {
    this.isOpen = false;
    this.activeFilters.clear();
    this.addFilter();
    this.filters = { 
      ...new IntegratedDistributorsFilters(), 
      generalCompanyFilter: this.filters?.generalCompanyFilter ?? null 
    };
    this.stateService.filterIntegratedDistributors(this.filters);
  }

  onSubmitClick() {
    this.isOpen = false;
    this.stateService.filterIntegratedDistributors(this.filters);
  }

  resetValue(index: number) {
    let newValue;

    switch(this.filterTypePipe.transform(this.activeFilters.at(index).get('id')?.value)) {
      case 'boolean':
        newValue = true;
        break;
      case 'date':
        newValue = this.dateTimePipe.transform(new Date().toISOString().split('T')[0], 'MMM dd, yyyy');
        break;
      default: 
        newValue = null;
        break;
    }

    this.activeFilters.at(index).get('value')?.setValue(newValue);
  }

  addFilter() {
    this.activeFilters.push(
      this.formBuilder.group({
        id: [null as (keyof IntegratedDistributorsFilters | null)],
        value: [null]
      })
    );
  }

  removeFilter(index: number) {
    this.activeFilters.removeAt(index);
  }
}

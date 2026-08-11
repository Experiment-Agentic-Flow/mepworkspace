import { Component, EventEmitter, Input, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { debounceTime, map, Observable, startWith, Subject, takeUntil } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { AbstractControl, FormArray, FormBuilder, FormGroup, ValidationErrors } from '@angular/forms';
import { TranslocoService } from '@jsverse/transloco';
import { IntegratedDistributorsTranslocoLoadService } from '../../services/integrated-distributors-transloco-load.service';
import { DatePipe } from '@angular/common';
import { FilterTypePipe } from '@hcworkspace/admin-assist-portal/shared/model';
import { IntegratedDistributorsFilters } from '@hcworkspace/admin-assist-portal/app';

@Component({
  selector: 'mep-filter-panel',
  templateUrl: './filter-panel.component.html',
  styleUrl: './filter-panel.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class FilterPanelComponent implements OnInit, OnDestroy {
  @Input() openModalEvent: EventEmitter<void> = new EventEmitter();

  private unsubscribe$ = new Subject<void>();
  readonly translationBaseSelector = 'integratedDistributors.filterPanel';

  filterForm: FormGroup;
  isOpen: boolean = false;
  filters: IntegratedDistributorsFilters | null = null;
  filterOptions: { id: string; label: string }[] = [];
  timeOptions: string[] = [];
  activeFilters$: Observable<any[]>;

  get activeFilters() {
    return this.filterForm.get('activeFilters') as FormArray;
  }

  constructor(
    private stateService: StateService,
    private translocoService: TranslocoService,
    private formBuilder: FormBuilder,
    private filterTypePipe: FilterTypePipe,
    private dateTimePipe: DatePipe,
    private integratedDistributorsTranslocoLoadService: IntegratedDistributorsTranslocoLoadService
  ) {
    this.filterForm = this.formBuilder.group({
      activeFilters: this.formBuilder.array([]),
    });

    this.activeFilters$ = this.activeFilters.valueChanges.pipe(
      startWith(this.activeFilters.controls),
      debounceTime(0),
      map(() => this.activeFilters.controls)
    );
  }

  ngOnInit(): void {
    this.integratedDistributorsTranslocoLoadService.isTranslationLoaded$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(() => {
        this.setupFilterOptions();
        this.setupTimeOptions();
      });

    this.openModalEvent.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.isOpen = true;
    });

    this.stateService.integratedDistributorsFilters$.pipe(takeUntil(this.unsubscribe$)).subscribe((filters) => {
      this.filters = filters;
      this.setFilters();
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }

  setupFilterOptions() {
    const keys = Object.keys(IntegratedDistributorsFilters.types).filter((key) => key !== 'generalCompanyFilter');

    this.filterOptions = keys
      .map((key) => ({
        id: key,
        label: this.translocoService.translate(`integratedDistributors.grid.${key}`),
      }))
      .sort((a, b) => a.label.localeCompare(b.label));
  }

  setupTimeOptions() {
    this.timeOptions = Array.from({ length: 24 }, (_, hour) => {
      const time = new Date(0, 0, 0, hour, 0);
      return this.dateTimePipe.transform(time, 'HH:mm')!;
    });
  }

  setFilters() {
    this.activeFilters.clear();

    if (!this.filters) {
      this.addFilter();
      return;
    }

    const keys = (Object.keys(this.filters) as Array<keyof IntegratedDistributorsFilters>).filter(
      (key) => key !== 'generalCompanyFilter' && this.filters![key] !== null
    );

    keys.sort((a, b) => {
      const labelA = this.translocoService.translate(`integratedDistributors.grid.${a}`);
      const labelB = this.translocoService.translate(`integratedDistributors.grid.${b}`);
      return labelA.localeCompare(labelB);
    });

    keys.forEach((key) => {
      let filterValue = this.filters![key];

      if (this.filterTypePipe.transform(key) === 'date') {
        const startTime = this.dateTimePipe.transform((filterValue as any).startDate, 'HH:mm');
        const endTime = this.dateTimePipe.transform((filterValue as any).endDate, 'HH:mm');
        filterValue = {
          startDate: this.dateTimePipe.transform((filterValue as any).startDate, 'MMM dd, yyyy'),
          endDate: this.dateTimePipe.transform((filterValue as any).endDate, 'MMM dd, yyyy'),
          startTime: this.timeOptions.includes(startTime!) && this.timeOptions[0] != startTime ? startTime : null,
          endTime: this.timeOptions.includes(endTime!) ? endTime : null,
        } as any;
      }

      this.activeFilters.push(
        this.formBuilder.group({
          id: [key],
          value: [filterValue, [this.dateRangeValidator()]],
        })
      );
    });

    if (this.activeFilters.length === 0) {
      this.addFilter();
    }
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
      generalCompanyFilter: this.filters?.generalCompanyFilter ?? null,
    };
    this.stateService.filterIntegratedDistributors(this.filters);
  }

  onSubmitClick() {
    this.isOpen = false;

    const newFilters = new IntegratedDistributorsFilters();
    newFilters.generalCompanyFilter = this.filters?.generalCompanyFilter ?? null;

    this.activeFilters.controls.forEach((control) => {
      const id = control.get('id')?.value as keyof IntegratedDistributorsFilters;
      const value = control.get('value')?.value;

      if (id && this.filterTypePipe.transform(id) === 'date') {
        const startDatePart = value?.startDate
          ? new Date(value.startDate).toLocaleDateString('en-CA').split('T')[0]
          : new Date().toLocaleDateString('en-CA').split('T')[0];
        const endDatePart = value?.endDate
          ? new Date(value.endDate).toLocaleDateString('en-CA').split('T')[0]
          : new Date().toLocaleDateString('en-CA').split('T')[0];
        const startTimePart = value?.startTime ?? '00:00';
        const endTimePart = value?.endTime ?? '23:59';
        (newFilters as any)[id] = {
          startDate: new Date(`${startDatePart}T${startTimePart}:00`),
          endDate: new Date(`${endDatePart}T${endTimePart}:00`),
        };
      } else {
        (newFilters as any)[id] = value;
      }
    });

    this.filters = newFilters;
    this.stateService.filterIntegratedDistributors(this.filters);
  }

  resetValue(index: number) {
    let newValue;

    switch (this.filterTypePipe.transform(this.activeFilters.at(index).get('id')?.value)) {
      case 'boolean':
        newValue = true;
        break;
      case 'date':
        const currentDate = this.dateTimePipe.transform(new Date().toISOString().split('T')[0], 'MMM dd, yyyy');
        newValue = { startDate: currentDate, endDate: currentDate, startTime: null, endTime: null };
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
        id: [null as keyof IntegratedDistributorsFilters | null],
        value: [null, [this.dateRangeValidator()]],
      })
    );
  }

  dateRangeValidator() {
    return (control: AbstractControl): ValidationErrors | null => {
      const val = control.value;
      if (!val || typeof val !== 'object') return null;

      const { startDate, endDate, startTime, endTime } = val;
      if (!startDate || !endDate) return null;

      const startDatePart = new Date(startDate).toLocaleDateString('en-CA').split('T')[0];
      const endDatePart = new Date(endDate).toLocaleDateString('en-CA').split('T')[0];
      const startTimePart = startTime ?? '00:00';
      const endTimePart = endTime ?? '23:59';
      const intervalStartTime = new Date(`${startDatePart}T${startTimePart}:00`);
      const intervalEndTime = new Date(`${endDatePart}T${endTimePart}:00`);

      return intervalStartTime > intervalEndTime ? { timeIntervalInvalid: true } : null;
    };
  }

  removeFilter(index: number) {
    this.activeFilters.removeAt(index);
  }
}

/*
  This component was copied from projects !!!
  Adapt it as needed for work packages !!! -- we may not need all the same functionality -- but it was easier to copy and remove stuff than to start from scratch.
  If we decide we need similar functionality in other places (fabui-design decide to implement patterns instead of random stuff),
  we can always extract it to a shared location -- but for now, let's keep it here - we don't want to over-engineer it until we know what we actually want/need.
*/
import { Component, InputSignal, computed, input, output } from '@angular/core';
import { RouterModule } from '@angular/router';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { featureScopeFactory } from '../../../transloco.scope';
import { ModusWcTextInput, ModusWcSelect, ModusWcButton, ModusWcIcon, ModusWcButtonGroup } from '@trimble-oss/moduswebcomponents-angular';
import {
  KeywordSearchField,
  PROJECT_KEYWORD_SEARCH_FIELDS,
  PROJECT_SORT_FIELDS,
  SortFieldKey,
  SortOrder,
  isKeywordSearchField,
  isSortFieldKey,
} from '@hcworkspace/fabui/projects/model';

@Component({
  selector: 'fabui-work-package-list-controls',
  standalone: true,
  imports: [
    RouterModule,
    TranslocoModule,
    ModusWcTextInput,
    ModusWcSelect,
    ModusWcButton,
    ModusWcIcon,
    ModusWcButtonGroup,
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  templateUrl: './work-package-list-controls.component.html',
  styleUrls: ['./work-package-list-controls.component.scss'],
})
export class WorkPackageListControlsComponent {
  private readonly defaultSearchFields: KeywordSearchField[] = ['name', 'number'];
  readonly viewMode: InputSignal<'grid' | 'list' | 'table'> = input<'grid' | 'list' | 'table'>('grid');
  readonly searchTerm: InputSignal<string> = input('');
  readonly searchFields: InputSignal<KeywordSearchField[]> = input<KeywordSearchField[]>([
    ...this.defaultSearchFields,
  ]);
  readonly searchTags: InputSignal<string[]> = input<string[]>([]);
  readonly sortField: InputSignal<SortFieldKey> = input<SortFieldKey>('name');
  readonly sortOrder: InputSignal<SortOrder> = input<SortOrder>('asc');

  readonly paginationLoaded: InputSignal<number> = input(0);
  readonly paginationTotal: InputSignal<number> = input(0);

  readonly sortFieldLabels: Record<SortFieldKey, string> = {
    actualcompletion: 'Actual Completion',
    assignedshop: 'Assigned Shop',
    company: 'Company',
    createdat: 'Create Date',
    description: 'Description',
    estimatedcompletion: 'Estimated Completion',
    'generalcontractor.name': 'General Contractor',
    jobsitecity: 'Jobsite City',
    jobsitecountry: 'Jobsite Country',
    jobsitepostalcode: 'Jobsite Postal Code',
    jobsitestateprovince: 'Jobsite State/Province',
    name: 'Name',
    notes: 'Notes',
    number: 'Number',
    prefix: 'Prefix',
    projecttype: 'Project Type',
    sequence: 'Sequence',
    startdate: 'Start Date',
    status: 'Status',
    suffix: 'Suffix',
    updatedat: 'Update Date',
  };

  readonly sortOptions = computed(() => {
    //const orderLabel = this.sortOrder() === 'desc' ? ' (desc)' : ' (asc)';
    const orderLabel = this.sortOrder() === 'desc' ? '' : '';
    return PROJECT_SORT_FIELDS.map((value) => ({
      label: `${this.sortFieldLabels[value]}${orderLabel}`,
      value,
    }));
  });

  readonly searchFieldLabels: Record<KeywordSearchField, string> = {
    company: 'Company',
    description: 'Description',
    name: 'Name',
    notes: 'Notes',
    number: 'Number',
  };

  readonly searchFieldOptions = computed(() =>
    PROJECT_KEYWORD_SEARCH_FIELDS.map((value) => ({
      label: this.searchFieldLabels[value],
      value,
    }))
  );

  readonly viewModeChange = output<'grid' | 'list' | 'table'>();
  readonly searchTermChange = output<string>();
  readonly searchFieldsChange = output<KeywordSearchField[]>();
  readonly searchTagsChange = output<string[]>();
  readonly sortFieldChange = output<SortFieldKey>();
  readonly sortOrderChange = output<SortOrder>();
  readonly clearRequested = output<void>();
  readonly refreshRequested = output<void>();

  onViewModeChange(mode: 'grid' | 'list' | 'table'): void {
    this.viewModeChange.emit(mode);
  }

  onSearchTermChange(value: string): void {
    this.searchTermChange.emit(value);
  }

  onSearchFieldsChange(value: unknown): void {
    const fields = this.normalizeSearchFields(value);
    this.searchFieldsChange.emit(fields.length > 0 ? fields : [...this.defaultSearchFields]);
  }

  onSearchFieldsSelectChange(event: Event): void {
    const select = event.target as HTMLSelectElement | null;
    if (!select) {
      this.onSearchFieldsChange([]);
      return;
    }

    const selectedValues = Array.from(select.selectedOptions).map((option) => option.value);
    this.onSearchFieldsChange(selectedValues);
  }

  onSortFieldChange(value: string): void {
    if (isSortFieldKey(value)) {
      this.sortFieldChange.emit(value);
    }
  }

  onSearchTagsChange(value: string | string[]): void {
    if (typeof value === 'string') {
      const tags = value
        .split(',')
        .map((entry) => entry.trim())
        .filter((entry) => entry.length > 0);
      this.searchTagsChange.emit(tags);
    } else if (Array.isArray(value)) {
      const tags = value
        .filter((entry): entry is string => typeof entry === 'string')
        .map((entry) => entry.trim())
        .filter((entry) => entry.length > 0);
      this.searchTagsChange.emit(tags);
    } else {
      this.searchTagsChange.emit([]);
    }
  }

  onSortOrderChange(value: string): void {
    if (value === 'asc' || value === 'desc') {
      this.sortOrderChange.emit(value);
    }
  }

  private normalizeSearchFields(value: unknown): KeywordSearchField[] {
    if (Array.isArray(value)) {
      return value.filter(
        (entry): entry is KeywordSearchField =>
          typeof entry === 'string' && isKeywordSearchField(entry)
      );
    }

    if (typeof value === 'string') {
      const entries = value
        .split(',')
        .map((entry) => entry.trim())
        .filter((entry) => entry.length > 0);

      return entries.filter(isKeywordSearchField);
    }

    return [];
  }

  onClear(): void {
    this.clearRequested.emit();
  }

  onRefresh(): void {
    this.refreshRequested.emit();
  }
}

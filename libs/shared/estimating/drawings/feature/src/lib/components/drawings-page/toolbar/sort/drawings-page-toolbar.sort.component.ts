import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { TranslocoPipe } from '@jsverse/transloco';
import { NgSelectModule } from '@ng-select/ng-select';
import { AngularSvgIconModule } from 'angular-svg-icon';

const options = Object.freeze([
  {
    key: 'numberText',
    values: [
      { sortBy: 'numberText', sortOrder: 'asc' },
      { sortBy: 'name', sortOrder: 'asc' },
    ],
  },
  {
    key: 'name',
    values: [
      { sortBy: 'name', sortOrder: 'asc' },
      { sortBy: 'numberText', sortOrder: 'asc' },
    ],
  },
  {
    key: 'versionText',
    values: [
      { sortBy: 'versionNumber', sortOrder: 'asc' },
      { sortBy: 'numberText', sortOrder: 'asc' },
      { sortBy: 'name', sortOrder: 'asc' },
    ],
  },
  {
    key: 'status',
    values: [
      { sortBy: 'status', sortOrder: 'asc' },
      { sortBy: 'numberText', sortOrder: 'asc' },
      { sortBy: 'name', sortOrder: 'asc' },
    ],
  },
  {
    key: 'uploadedOldestFirst',
    values: [
      { sortBy: 'createdDate', sortOrder: 'asc' },
      { sortBy: 'numberText', sortOrder: 'asc' },
      { sortBy: 'name', sortOrder: 'asc' },
    ],
  },
  {
    key: 'uploadedMostRecentFirst',
    values: [
      { sortBy: 'createdDate', sortOrder: 'desc' },
      { sortBy: 'numberText', sortOrder: 'asc' },
      { sortBy: 'name', sortOrder: 'asc' },
    ],
  },
] as const);

type SortDropdownOption = (typeof options)[number];

@Component({
  selector: 'mep-drawings-page-toolbar-sort',
  imports: [AngularSvgIconModule, FormsModule, NgSelectModule, TranslocoPipe],
  template: `
    <ng-select
      class="drawings-sort-dropdown"
      [items]="$any(options)"
      [clearable]="false"
      [searchable]="false"
      [closeOnSelect]="true"
      [ngModel]="selectedOption()"
      (ngModelChange)="onSelectChange($event)"
    >
      <ng-template ng-label-tmp let-item="item">
        <span class="select-label">
          <svg-icon [src]="sortLabelIcon()" [svgStyle]="{ width: '16px', height: '16px' }" />
          {{ 'drawingsFeature.newDrawingList.' + item.key | transloco }}
        </span>
      </ng-template>

      <ng-template ng-option-tmp let-item="item">
        {{ 'drawingsFeature.newDrawingList.' + item.key | transloco }}
      </ng-template>
    </ng-select>
  `,
  styleUrl: './drawings-page-toolbar.sort.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DrawingsPageToolbarSortComponent {
  private readonly drawingsFacade = inject(DrawingsFacade);

  readonly options = options;

  readonly selectedOption = computed<SortDropdownOption>(() => {
    const activeSort = this.drawingsFacade.activeSort();
    return options.find((option) => {
      return (
        option.values.length === activeSort.length &&
        option.values.every(
          (value, index) => value.sortBy === activeSort[index].sortBy && value.sortOrder === activeSort[index].sortOrder
        )
      );
    });
  });

  readonly sortLabelIcon = computed(() => {
    const ascending = this.selectedOption().values[0].sortOrder === 'asc';
    return ascending ? 'assets/estimation/images/sort-down.svg' : 'assets/estimation/images/sort-up.svg';
  });

  onSelectChange(selectedOption: SortDropdownOption) {
    this.drawingsFacade.sortDrawings([...selectedOption.values]);
  }
}

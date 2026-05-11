import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import {
  PatternSymbolCategory,
  getAutoCountCategoriesByIndustry,
} from '@hcworkspace/shared/estimating/autocount/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { NgSelectModule } from '@ng-select/ng-select';

@Component({
  selector: 'mep-autocount-editable-category',
  imports: [NgSelectModule, FormsModule, TranslocoPipe],
  template: `
    <label> {{ 'autoCount.category' | transloco }} </label>
    <ng-select
      data-test-id="autocount-category-select"
      [clearable]="false"
      [items]="items()"
      [ngModel]="category()"
      (change)="onSelectionChanged($event)"
      bindLabel="label"
      bindValue="value"
      [placeholder]="'autoCount.setCategory' | transloco"
    />
  `,
  styleUrl: './autocount-editable-category.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AutoCountEditableCategoryComponent {
  private readonly autocountFacade = inject(AutocountFacade);
  private readonly estimatesApi = inject(EstimatesApi);
  private readonly translocoService = inject(TranslocoService);

  readonly primarySearchId = input.required<string>();

  readonly category = computed(
    () =>
      this.autocountFacade.activeDrawingSearches().find((search) => search.searchId === this.primarySearchId())
        ?.category
  );

  readonly items = computed(() => {
    const categories = getAutoCountCategoriesByIndustry(this.estimatesApi.selectedEstimateIndustry()).map(
      (category) => ({
        label: this.translocoService.translate(`autoCount.categories.${category}`),
        value: category,
      })
    );
    categories.sort((a, b) => a.label.localeCompare(b.label));
    return categories;
  });

  onSelectionChanged({ value }: { value: PatternSymbolCategory }) {
    this.autocountFacade.patchSearch(this.primarySearchId(), { category: value });
  }
}

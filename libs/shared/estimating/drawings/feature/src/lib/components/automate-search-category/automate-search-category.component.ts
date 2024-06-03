import { Component, EventEmitter, Input, Output } from '@angular/core';
import { AutocountApi } from '@hcworkspace/shared/estimating/autocount/api';
import { AutocountAICategory } from '@hcworkspace/shared/estimating/autocount/model';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { TranslocoService } from '@ngneat/transloco';
import { take } from 'rxjs';
import { featureScopeName } from '../../transloco.scope';

@Component({
  selector: 'mep-automate-search-category',
  templateUrl: './automate-search-category.component.html',
  styleUrl: './automate-search-category.component.scss',
})
export class AutomateSearchCategoryComponent {
  AICategories: { id: string; name: string; checked: boolean }[] = [
    {
      id: AutocountAICategory.ReceptacleRecognition,
      name: this.translocoService.translate(`${featureScopeName}.runAIOnDrawings.receptacleRecognition`),
      checked: true,
    },
  ];

  @Input() selectedDrawingIds: string[] = [];
  @Output() onClose = new EventEmitter<void>();

  areCheckedCategories = false;

  constructor(
    private drawingsFacade: DrawingsFacade,
    private autocountApi: AutocountApi,
    private translocoService: TranslocoService
  ) {
    this.setCheckedCategories();
  }

  categorySelectionChanged() {
    this.setCheckedCategories();
  }

  runAIForSelectedDrawings() {
    let selectedDrawings: Drawing[] = [];

    this.drawingsFacade.allActiveDrawings$.pipe(take(1)).subscribe((drawings) => {
      selectedDrawings = drawings.filter((x) => this.selectedDrawingIds.includes(x.id));
    });

    const selectedDrawingsUrl: string[] = selectedDrawings.map((x) => x.pngPath).filter((x) => !!x);
    const selectedCategories = this.AICategories.filter((x) => x.checked).map((x) => x.id);

    if (selectedDrawingsUrl.length === 0 || selectedCategories.length === 0) {
      this.onClose.emit();
      return;
    }

    this.autocountApi.runAIForSelectedDrawings(selectedDrawings[0].estimateId, selectedDrawingsUrl, selectedCategories);

    this.onClose.emit();
  }

  onCancel() {
    this.onClose.emit();
  }

  private setCheckedCategories() {
    this.areCheckedCategories = this.AICategories.some((x) => x.checked);
  }
}

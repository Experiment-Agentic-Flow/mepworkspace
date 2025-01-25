import { Component, EventEmitter, Input, OnChanges, OnDestroy, OnInit, Output, SimpleChanges } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { featureScopeName } from '../../../transloco.scope';
import { PropertyInfo } from '@hcworkspace/livecount/models/model';
import { combineLatest, Subject, takeUntil } from 'rxjs';
import { AddModelDialogService } from '../../../add-model-dialog-services/add-model-dialog.service';

@Component({
  selector: 'mep-select-toi-builder-properties',
  templateUrl: './select-toi-builder-properties.component.html',
  styleUrl: './select-toi-builder-properties.component.scss',
})
export class SelectToiBuilderPropertiesComponent implements OnInit, OnDestroy {
  @Output() close = new EventEmitter();
  @Output() continue = new EventEmitter();
  selectedProperties: PropertyInfo[];
  description: string;
  warningMessage: string;
  selectedToiBuilderProperties: string[] = [];
  private unsubscribe$ = new Subject<void>();

  constructor(
    private translocoService: TranslocoService,
    private addModelDialogService: AddModelDialogService
  ) {
    this.description = this.translocoService.translate(`${featureScopeName}.newModelList.toiBuilder.description`);
    this.warningMessage = this.translocoService.translate(`${featureScopeName}.newModelList.toiBuilder.warningMessage`);
  }

  ngOnInit() {
    combineLatest([
      this.addModelDialogService.selectedModelProperties$,
      this.addModelDialogService.selectedToiBuilderProperties$
    ])
    .pipe(takeUntil(this.unsubscribe$))
    .subscribe(([selectedProperties, selectedToiBuilderProperties]) => {
      this.selectedProperties = selectedProperties;
      this.selectedToiBuilderProperties = selectedToiBuilderProperties;
      this.reconcileSelectedProperties();
    });
  }

  cancel() {
    this.close.emit();
  }

  continueToAddModel() {
    this.addModelDialogService.setSelectedToiBuilderProperties(this.selectedToiBuilderProperties);
    this.continue.emit();
  }

  onTagRemoval(tagId: string) {
    this.selectedToiBuilderProperties = this.selectedToiBuilderProperties.filter((item) => item !== tagId);
  }

  //This is included to update the selectedTOIBuilderProperties if any changes are made to the selected properties using the back button.
  reconcileSelectedProperties() {
    this.selectedToiBuilderProperties = this.selectedToiBuilderProperties.filter((existingProperty) =>
      this.selectedProperties.some((selectedProperty) => selectedProperty.id === existingProperty)
    );
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }
}

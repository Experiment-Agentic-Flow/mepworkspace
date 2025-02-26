import { Component, EventEmitter, Input, OnChanges, OnDestroy, OnInit, Output, SimpleChanges } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { featureScopeName } from '../../../transloco.scope';
import { PropertyInfo } from '@hcworkspace/livecount/models/model';
import { combineLatest, Subject, takeUntil } from 'rxjs';
import { AddModelDialogService } from '../../../services/add-model-dialog.service';
import { isEqual, sortBy } from 'lodash';

@Component({
  selector: 'mep-select-toi-builder-properties',
  templateUrl: './select-toi-builder-properties.component.html',
  styleUrl: './select-toi-builder-properties.component.scss',
  standalone: false
})
export class SelectToiBuilderPropertiesComponent implements OnInit, OnDestroy {
  @Output() close = new EventEmitter();
  @Output() continue = new EventEmitter();
  description: string;
  warningMessage: string;
  selectedProperties$ = this.addModelDialogService.selectedModelProperties$;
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
    this.addModelDialogService.selectedToiBuilderProperties$
    .pipe(takeUntil(this.unsubscribe$))
    .subscribe((selectedToiBuilderProperties) => {
      this.selectedToiBuilderProperties = selectedToiBuilderProperties;
    });
  }

  cancel() {
    this.close.emit();
  }

  continueToAddModel() {
    this.continue.emit();
  }

  onTagRemoval(tagId: string) {
    this.selectedToiBuilderProperties = this.selectedToiBuilderProperties.filter((item) => item !== tagId);
    this.addModelDialogService.setSelectedToiBuilderProperties(this.selectedToiBuilderProperties);
  }

  onValueChange(event) {
    const isEdited = !isEqual(sortBy(event.value), sortBy(this.selectedToiBuilderProperties));
    if(isEdited) 
    this.addModelDialogService.setSelectedToiBuilderProperties(this.selectedToiBuilderProperties);
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }
}

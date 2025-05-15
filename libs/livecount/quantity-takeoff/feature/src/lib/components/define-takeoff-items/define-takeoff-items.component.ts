import { Component, ViewChild, TemplateRef, Input } from '@angular/core';
import { Observable, Subject, takeUntil } from 'rxjs';
import { Model3D, ActivePropertiesInfo, ProductPsetProperties, AdditionalPsets } from '@hcworkspace/livecount/models/model';
import { ModelsFacade } from '@hcworkspace/livecount/models/data-access';
import { PsetDefinition } from '@hcworkspace/livecount/quantity-takeoff/model';
@Component({
  selector: 'mep-define-takeoff-items',
  templateUrl: './define-takeoff-items.component.html',
  styleUrls: ['./define-takeoff-items.component.scss'],
  standalone: false,
})
export class DefineTakeoffItemsComponent {
  private unsubscribe$ = new Subject<void>();
  showDefineTakeoffItemsModal = false;
  models$: Observable<Model3D[]>;
  @Input() activePropertiesList: ActivePropertiesInfo[] = [];
  selectedProperties: string[] = [];
  selectedModelInfo: { id: string, name: string };

  constructor(private modelFacade: ModelsFacade) {}

  ngOnInit(): void {
    this.modelFacade.models$.pipe(takeUntil(this.unsubscribe$)).subscribe((models) => {
      if (models.length > 0) {
        this.selectedModelInfo = { id: models[0].id, name: models[0].name };
      }
    });
    this.initializeSelectedProperties();
  }

  getActiveProperties(): ActivePropertiesInfo | null {
    return this.activePropertiesList?.find((info) => info.jobModelId === this.selectedModelInfo.id) || null;
  }

  openDefineTakeoffItemsModal() {
    this.showDefineTakeoffItemsModal = true;
  }

  closeDefineTakeoffItemsModal() {
    this.showDefineTakeoffItemsModal = false;
  }

  private initializeSelectedProperties(): void {
    if (this.activePropertiesList?.length > 0) {
      this.activePropertiesList.forEach((modelPropertyInfo) => {
        this.selectedProperties.push(
          ...modelPropertyInfo['activeProperties']
            .filter((item) => item.id === `${ProductPsetProperties.ProductName},${AdditionalPsets.Product}`)
            .map((item) => item.id)
        );
      });
    }
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}

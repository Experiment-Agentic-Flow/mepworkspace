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
  selectedModelName: string;
  @Input() activePropertiesList: ActivePropertiesInfo[] = [];
  defaultSelectedProperties: string[] = [];
  active3DProperties: PsetDefinition[] = [];

  constructor(private modelFacade: ModelsFacade) {}

  ngOnInit(): void {
    this.modelFacade.models$.pipe(takeUntil(this.unsubscribe$)).subscribe((models) => {
      if (models.length > 0) {
        this.selectedModelName = models[0].name;
      }
    });
    this.processActivePropertiesList();
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }

  openDefineTakeoffItemsModal() {
    this.showDefineTakeoffItemsModal = true;
  }

  closeDefineTakeoffItemsModal() {
    this.showDefineTakeoffItemsModal = false;
  }

  onModelSelect(model: Model3D): void {
    this.selectedModelName = model.name;
  }

  private processActivePropertiesList(): void {
    if (this.activePropertiesList?.length > 0) {
      this.activePropertiesList.forEach((modelPropertyInfo) => {
        this.defaultSelectedProperties.push(
          ...modelPropertyInfo['activeProperties']
            .filter((item) => item.id === `${ProductPsetProperties.ProductName},${AdditionalPsets.Product}`)
            .map((item) => item.id)
        );
        this.active3DProperties = [...this.active3DProperties, ...modelPropertyInfo['activeProperties']];
      });
    }
  }
}

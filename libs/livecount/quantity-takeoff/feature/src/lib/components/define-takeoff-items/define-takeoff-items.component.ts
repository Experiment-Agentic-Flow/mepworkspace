import { Component, ViewChild, TemplateRef } from '@angular/core';
import { Observable } from 'rxjs';
import { Model3D } from '@hcworkspace/livecount/models/model';
import { ModelsFacade } from '@hcworkspace/livecount/models/data-access';
@Component({
  selector: 'mep-define-takeoff-items',
  templateUrl: './define-takeoff-items.component.html',
  styleUrls: ['./define-takeoff-items.component.scss'],
  standalone: false,
})
export class DefineTakeoffItemsComponent {
  showDefineTakeoffItemsModal = false;
  models$: Observable<Model3D[]>;
  selectedModelName: string;

  constructor(private modelFacade: ModelsFacade) {}

  ngOnInit(): void {
    this.models$ = this.modelFacade.models$;
    this.models$.subscribe((models) => {
      if (models.length > 0) {
        this.selectedModelName = models[0].name;
      }
    });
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
}

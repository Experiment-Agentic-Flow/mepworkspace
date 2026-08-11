import { ViewChild, Component, ChangeDetectionStrategy } from '@angular/core';
import { ContentHostDirective } from '../../directives/content-host.directive';
import { ContentPanelComponentKey } from './content-panel-component-keys';
import { ComponentCreatorService } from '../../services/component-creator.service';

@Component({
  selector: 'mep-content-panel-base',
  template: '<div></div>',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export abstract class ContentPanelBase<T> {
  @ViewChild(ContentHostDirective, { static: true }) contentHost: ContentHostDirective;

  constructor(private componentCreator: ComponentCreatorService) {}

  protected loadComponent(providerId: string) {
    this.componentCreator
      .loadComponent(this.contentHost, providerId, this.contentComponentKey)
      .subscribe((component) => {
        this.componentBeforeInit();
        this.bindComponentInputs(component);
        this.bindComponentOutputs(component);
      });
  }

  abstract get contentComponentKey(): ContentPanelComponentKey;

  abstract bindComponentInputs(component: T);

  abstract bindComponentOutputs(component: T);

  abstract componentBeforeInit();
}

import { ViewChild, Directive } from '@angular/core';
import { ContentHostDirective } from '../../directives/content-host.directive';
import { ContentPanelComponentKey } from './content-panel-component-keys';
import { ComponentCreatorService } from '../../services/component-creator.service';

@Directive()
export abstract class ContentPanelBase<T>  {

  @ViewChild(ContentHostDirective, { static: true }) contentHost: ContentHostDirective;

  constructor(private componentCreator: ComponentCreatorService) { }

  protected loadComponent(providerId: string) {
    this.componentCreator.loadComponent(this.contentHost, providerId, this.contentComponentKey)
      .subscribe(component => {
        this.bindComponentInputs(component);
        this.bindComponentOutputs(component);
      });
  }

  abstract get contentComponentKey(): ContentPanelComponentKey;

  abstract bindComponentInputs(component: T);

  abstract bindComponentOutputs(component: T);
}

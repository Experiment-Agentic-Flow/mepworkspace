import { ViewChild, ComponentFactoryResolver, OnInit, OnDestroy } from '@angular/core';
import { ComponentRegistrationService } from '../../services/component-registration.service';
import { takeWhile, map, tap, filter } from 'rxjs/operators';
import { ContentHostDirective } from './content-host.directive';
import { ContentPanelComponentKey } from './content-panel-component-keys';
import { ContentProviderFacade } from '@hcworkspace/shared/content-search/data-access';

export abstract class ContentPanelBase<T> implements OnInit, OnDestroy {
  isAlive = true;
  @ViewChild(ContentHostDirective, { static: true }) contentHost: ContentHostDirective;

  constructor(private componentFactoryResolver: ComponentFactoryResolver,
    private componentRegistrationService: ComponentRegistrationService,
    public contentProviderFacade: ContentProviderFacade) {
  }

  private loadComponent(catalogId: string) {
    const registeredComponent = this.componentRegistrationService.getRegisteredComponent(catalogId, this.contentComponentKey);
    const componentFactory = this.componentFactoryResolver.resolveComponentFactory(registeredComponent);
    const viewContainerRef = this.contentHost.viewContainerRef;
    viewContainerRef.clear();
    const componentRef = viewContainerRef.createComponent(componentFactory);

    this.bindComponentInputs(<any>componentRef.instance);
    this.bindComponentOutputs(<any>componentRef.instance);
  }

  ngOnInit() {
    this.contentProviderFacade.selectedContentProvider$.pipe(
      takeWhile(() => this.isAlive),
      filter(provider => provider != null && provider.id != null),
      map(provider => provider.id),
    )
      .subscribe(providerId => {
        this.loadComponent(providerId);
      });
  }

  abstract get contentComponentKey(): ContentPanelComponentKey;

  abstract bindComponentInputs(component: T);

  abstract bindComponentOutputs(component: T);

  ngOnDestroy() {
    this.isAlive = false;
  }
}

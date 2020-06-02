import { ViewChild, ComponentFactoryResolver, OnInit, OnDestroy } from '@angular/core';
import { CatalogService } from '../../services/catalog.service';
import { ComponentRegistrationService } from '../../services/component-registration.service';
import { takeWhile, map, tap, filter } from 'rxjs/operators';
import { ContentHostDirective } from './content-host.directive';
import { ContentComponentKey } from '../../models/content-search-component';

export abstract class ContentPanelBase<T> implements OnInit, OnDestroy {
  isAlive = true;
  @ViewChild(ContentHostDirective, { static: true }) contentHost: ContentHostDirective;

  constructor(private componentFactoryResolver: ComponentFactoryResolver,
    private componentRegistrationService: ComponentRegistrationService,
    public catalogService: CatalogService) {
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
    this.catalogService.selectedCatalog$.pipe(
      takeWhile(() => this.isAlive),
      filter(catalog => catalog != null && catalog.id != null),
      map(catalog => catalog.id),
    )
      .subscribe(catalogId => {
        this.loadComponent(catalogId);
      });
  }

  abstract get contentComponentKey(): ContentComponentKey;

  abstract bindComponentInputs(component: T);

  abstract bindComponentOutputs(component: T);

  ngOnDestroy() {
    this.isAlive = false;
  }
}

import { ComponentFactoryResolver, Injectable } from '@angular/core';
import { ComponentRegistrationService } from './component-registration.service';
import { of, Observable } from 'rxjs';
import { SharedContentSearchFeatureModule } from '../shared-content-search-feature.module';

@Injectable({ providedIn: 'root' })
export class ComponentCreatorService {

  constructor(private componentFactoryResolver: ComponentFactoryResolver,
    private componentRegistrationService: ComponentRegistrationService) {
  }

  loadComponent(contentHost: any, providerId: string, componentKey: string): Observable<any> {
    const componentRegistration = this.componentRegistrationService.getComponentRegistration(providerId, componentKey);
    const componentFactory = this.componentFactoryResolver.resolveComponentFactory(componentRegistration.component);
    const viewContainerRef = contentHost.viewContainerRef;
    viewContainerRef.clear();

    const componentRef = viewContainerRef.createComponent(componentFactory);
    componentRef.instance.config = componentRegistration.componentConfig;

    // Wrap all properties of the component so that we can mark the component as requiring change detection when a property value is updated.
    // This is neccessary as the dynamic component being created will have its inputs updated programatically and not through template 
    // bindings. The below is to replicate what would occur if the binding was done via the view.
    Object.keys(componentRef.instance).forEach(property => {
      const originalProperty = Object.getOwnPropertyDescriptor(componentRef.instance, property);
      Object.defineProperty(componentRef.instance, property, {
        get: () => {
          return originalProperty.value;
        },
        set: (value) => {
          originalProperty.value = value;
          componentRef.changeDetectorRef.markForCheck();
        }
      })
    });

    return of(componentRef.instance);
  }
}

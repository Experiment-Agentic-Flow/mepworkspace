import { ComponentFactoryResolver, Injectable } from '@angular/core';
import { ComponentRegistrationService } from './component-registration.service';
import { of, Observable } from 'rxjs';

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
    componentRef.instance.config = componentRegistration.params

    return of(componentRef.instance);
  }
}

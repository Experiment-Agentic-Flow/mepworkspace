import { Type, Injectable } from '@angular/core';

export interface ComponentRegistration<T, U> {
  component: Type<T>;
  componentConfig: U
}

interface ComponentMap {
  [parentId: string]: {
    [componentKey: string]: {
      component: Type<any>,
      componentConfig: any
    }
  }
}

@Injectable({ providedIn: 'root' })
export class ComponentRegistrationService {
  private componentMap: ComponentMap = {};

  constructor() { }

  registerComponent<T, U>(parentId: string, componentKey: string, component: Type<T>, componentConfig?: U) {
    this.componentMap[parentId] = this.componentMap[parentId] || {};
    this.componentMap[parentId][componentKey] = { component, componentConfig }
  }

  getComponentRegistration<T, U>(parentId: string, commponentKey: string): ComponentRegistration<T, U> {
    if (!this.componentMap[parentId] || !this.componentMap[parentId][commponentKey]) {
      throw new Error("No component has been registered for the specified key.");
    }

    return this.componentMap[parentId][commponentKey];
    
  }
}

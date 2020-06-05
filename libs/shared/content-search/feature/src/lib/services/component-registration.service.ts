import { Type, Injectable } from '@angular/core';

export interface ComponentRegistration<T, U> {
  component: Type<T>;
  params: U
}

interface ComponentMap {
  [parentId: string]: {
    [componentKey: string]: {
      component: Type<any>,
      params: any
    }
  }
}

@Injectable({ providedIn: 'root' })
export class ComponentRegistrationService {
  private componentMap: ComponentMap = {};

  constructor() { }

  registerComponent<T, U>(parentId: string, componentKey: string, component: Type<T>, componentParams?: U) {
    this.componentMap[parentId] = this.componentMap[parentId] || { };
    this.componentMap[parentId][componentKey] = { component: component, params: componentParams }
  }

  getComponentRegistration<T, U>(parentId: string, commponentKey: string): ComponentRegistration<T, U> {
    if (!this.componentMap[parentId] || !this.componentMap[parentId][commponentKey]) {
      throw new Error("No component has been registered for the specified key.");
    }

    return {
      component: this.componentMap[parentId][commponentKey].component,
      params: this.componentMap[parentId][commponentKey].params
    }
  }
}


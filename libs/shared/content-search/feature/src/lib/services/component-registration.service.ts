import { Type, Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ComponentRegistrationService {
  private componentMap: {
    [id: string]: { [key: string]: Type<any> }
  } = {};

  constructor() { }

  
  registerComponent<T, U>(parentId: string, componentKey: string, component: Type<T>, componentParams: U) {
    this.componentMap[parentId] = this.componentMap[parentId] || { };
    this.componentMap[parentId][componentKey] = component;

    // TODO: save params in a component config map.
  }

  getRegisteredComponent<T>(parentId: string, commponentKey: string): Type<T> {
    if (!this.componentMap[parentId] || !this.componentMap[parentId][commponentKey]) {
      throw new Error("No component has been registered for the specified key.");
    }

    return this.componentMap[parentId][commponentKey];
  }

  getRegisteredComponentParams<T>(parentId: string, commponentKey: string): T {
    // TODO: grab params from map
    return <any>{};
  }
}

export interface Componentregistration<T, U> {
  component: Type<T>;
  params: U
}

import { Type, Injectable, Component } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ComponentRegistrationService {
  private componentMap: { 
    [id: string]: { [key: string]: Type<any> } 
  } = { };

  constructor() { }

  registerComponent<T>(parentId: string, componentKey: string, component: Type<T>) {
    this.componentMap[parentId] = this.componentMap[parentId] || { componentKey: null };
    this.componentMap[parentId][componentKey] = component;
  }

  getRegisteredComponent<T>(parentId: string, commponentKey: string): Type<T>  {
    const registeredComponent = (this.componentMap[parentId] || { })[commponentKey];
    return registeredComponent;
  }
}

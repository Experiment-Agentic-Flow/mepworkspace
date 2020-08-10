/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { JsonRequest } from './json-request';
import { JsonException } from './json-exception';

@Injectable({
  providedIn: 'root'
})
export class JsMessageService {

  constructor() { }

  private controller: any;
  private methods: Map<string, string>;

  /**
   * @internal
   * Registers provided controller to the Browser object, so it can be acced by .NET
   * @param controller the controller to register.
   */
  public registerController(controller: any): void {
    this.controller = controller;
    const methodNames = Object.getOwnPropertyNames(Object.getPrototypeOf(controller));
    this.methods = new Map<string, string>();
    methodNames.forEach(method => this.methods.set(method.toUpperCase(), method));
  }

  /**
   * @internal
   */
  public handleRequest(request: JsonRequest): any {
    const upperCaseMethod: string = request.method.toUpperCase();
    const methodName: string = this.methods.get(upperCaseMethod);

    // Check the method name
    if (methodName == null) {
       // exception => JsonException
       const exception: JsonException = {data: undefined, code: -32601, message: 'Method: \'' + request.method + '\' doesn\'t exist in Angular!'};
       console.error(exception);
       throw new EvalError(JSON.stringify(exception));
    }

    // Check the number of parameters
    const controllerParamCount = this.controller[methodName].length;
    const requestParamCount = request.params.length;
    if (controllerParamCount !== requestParamCount) {
       // exception => JsonException
       const exception: JsonException = {
         data: undefined,
         code: -32602,
         message: 'Number of parameters don\'t match! ' + controllerParamCount + ' params found in Angular and ' + requestParamCount + ' params found in the request.'
        };
       console.error(exception);
       throw new EvalError(JSON.stringify(exception));
    }

    const result = this.controller[methodName](...request.params);
    return result;
  }
}

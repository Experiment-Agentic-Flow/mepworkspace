/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';

import { JsMessageService } from './js-message.service';
import { JsonRequest } from './json-request';
import { JsonException } from './json-exception';

describe('JsMessageService', () => {
  let service: JsMessageService;
  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.get(JsMessageService);
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  class TestController {

    public HighLightElement(elementId: number, elementId2: string) {
        console.log('Test' + elementId + elementId2);
    }
  }

  it('registerController', () => {
     const testController = new TestController();
     service.registerController(testController);
     const controller = (service as any).controller;
     const methods = (service as any).methods;

    // Test the controller results.
     expect(controller).toBe(testController);
    // Test the methods result
     const expectedResult = new Map<string, string>();
     expectedResult.set('CONSTRUCTOR', 'constructor');
     expectedResult.set('HIGHLIGHTELEMENT', 'HighLightElement');
     expect(methods).toEqual(expectedResult);
  });

  it('handleRequest method name no errors', () => {
    const request: JsonRequest = JSON.parse('{"jsonrpc":"2.0","method":"HighLightElement","params":' + '[1,2]' + '}');
    // Register a controller
    const testController = new TestController();
    service.registerController(testController);
    // Handle the request from dot net
    spyOn(console, 'log');
    service.handleRequest(request);

    // Test if the method from the controller has been called
    const logedInfo = 'Test' + 1 + '2';
    expect(console.log).toHaveBeenCalledWith(logedInfo);
  });

  it('handleRequest method name null', () => {
    const request: JsonRequest = JSON.parse('{"jsonrpc":"2.0","method":"Dummy","params":' + '[1,2]' + '}');
    // Register a controller
    const testController = new TestController();
    service.registerController(testController);
    // Handle the request from dot net
    spyOn(console, 'error');
    // Test if that an error had occured
    const exception: JsonException = {data: undefined, code: -32601, message:  'Method: \'Dummy\' doesn\'t exist in Angular!'};

    expect( () => service.handleRequest(request)).toThrow(new EvalError(JSON.stringify(exception)));
    expect(console.error).toHaveBeenCalledWith(exception);
  });

  it('handleRequest controller method parameters number don\'t match method parameters number', () => {
    const request: JsonRequest = JSON.parse('{"jsonrpc":"2.0","method":"HighLightElement","params":' + '[]' + '}');
    // Register a controller
    const testController = new TestController();
    service.registerController(testController);
    // Handle the request from dot net
    spyOn(console, 'error');
    // Test if that an error had occured
    const exception: JsonException = {
      data: undefined,
      code: -32602,
      message: 'Number of parameters don\'t match! ' + 2 + ' params found in Angular and ' + 0 + ' params found in the request.'
      };

    expect( () => service.handleRequest(request)).toThrow(new EvalError(JSON.stringify(exception)));
    expect(console.error).toHaveBeenCalledWith(exception);
  });
});

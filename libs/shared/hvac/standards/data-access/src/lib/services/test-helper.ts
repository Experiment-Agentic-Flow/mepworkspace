import {  HttpTestingController } from '@angular/common/http/testing';
export class TestHelper {
    static getHttpTestController(httpTestController: HttpTestingController, mockedResult: any, expectedURL: string, expectedMethodName: string) {
      const request = httpTestController.expectOne({
        url: expectedURL,
        method: expectedMethodName,
      });
      request.flush(mockedResult);
    }
  }
  
import { HttpClient } from "@angular/common/http"
import { TestBed, getTestBed  } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';

import { Injectable } from '@angular/core';
import { CrudService } from "./CrudService"

class Entity {
    id: string;
    name: string;
}

@Injectable()
class EntityService extends CrudService{
    constructor(http: HttpClient) {
        super("http://localhost:49792", "entities", http);
    }
}

// Base on:https://medium.com/netscape/testing-with-the-angular-httpclient-api-648203820712
// TODO: Make it work
xdescribe(CrudService.name, () => {
    let injector: TestBed;
    let service: EntityService;
    let httpMock: HttpTestingController;

    beforeEach(() => {
        TestBed.configureTestingModule({
          imports: [HttpClientTestingModule],
          providers: [EntityService]
        });
        injector = getTestBed();
        service = injector.get(EntityService);
        httpMock = injector.get(HttpTestingController);
      });

    // Test controller intercepts HTTP calls, hence you need to mock their responses, and no need to run API on your box.
    afterEach(() => {
        httpMock.verify();
      });

    it("should get entities using EntityService", () => {
        const entities: Entity[] = [{id:"1", name:"Name"}];

        service.get<Entity[]>().subscribe(data => {
            expect(data.length).toBe(1);
            //expect(data).toEqual(entities);
            });
        
        const req = httpMock.expectOne("http://localhost:49792/customer/abc/entifies");
        expect(req.request.method).toBe("GET");
        req.flush(entities);
    });
});
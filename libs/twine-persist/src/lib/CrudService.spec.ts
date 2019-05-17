
import { TestBed, async, inject } from '@angular/core/testing';
import { HttpClientModule, HttpClient } from '@angular/common/http';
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
        super("http://localhost:49792/costlibraries", "entities", http);
    }
}

describe(CrudService.name, () => {
    beforeEach(() => {
        TestBed.configureTestingModule({
          imports: [HttpClientModule, HttpClientTestingModule],
          providers: [EntityService]
        });
      });

    // Test controller intercepts HTTP calls, hence you need to mock their responses, and no need to run API on your box.
    afterEach(inject([HttpTestingController], (backend: HttpTestingController) => {
        backend.verify();
      }));

    it('should get entities using EntityService', async(inject([EntityService, HttpTestingController],
        (service: EntityService, backend: HttpTestingController) => {
            const entities: Entity[] = [{id:"1", name:"Name"}];

            service.get<Entity[]>().subscribe(
                data => {
                    expect(data.length).toBe(1);
                    expect(data).toEqual(entities);
                }
            );

            // Don't forget the ending /
            const req = backend.expectOne("http://localhost:49792/costlibraries/entities/");
            expect(req.request.method).toBe("GET");
            req.flush(entities);
        })));
});
import { TestBed, waitForAsync, inject } from '@angular/core/testing';
import { HttpClientModule, HttpClient } from '@angular/common/http';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';

import { Injectable } from '@angular/core';
import { CrudService } from './crud.service';
import { CrudServiceStub } from './crud-service-stub';
import { MockCrudService } from './mock.crud.service';
import { JsonPatch } from './json-patch';

class Entity {
  id: string;
  name: string;
}

@Injectable()
class EntityService extends CrudService {
  constructor(http: HttpClient) {
    super('http://localhost:49792/costlibraries', 'entities', http);
  }
}

// Top-level describe for CrudService and related HTTP behavior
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

  // Don't forget the ending /
  const entityUrl = 'http://localhost:49792/costlibraries/entities/';

  describe('get', () => {
    it('should get entities using EntityService', waitForAsync(
      inject([EntityService, HttpTestingController], (service: EntityService, backend: HttpTestingController) => {
        const entities: Entity[] = [{ id: '1', name: 'Name' }];

        service.get<Entity[]>().subscribe(data => {
          expect(data.length).toBe(1);
          expect(data).toEqual(entities);
        });

        const req = backend.expectOne(entityUrl);
        expect(req.request.method).toBe('GET');
        req.flush(entities);
      })
    ));
  });

  describe('getById', () => {
    it('should get entity by id using EntityService', waitForAsync(
      inject([EntityService, HttpTestingController], (service: EntityService, backend: HttpTestingController) => {
        const entities: Entity[] = [{ id: '1', name: 'Name' }];

        service.getById<Entity>('1').subscribe(data => {
          expect(data.id).toBe('1');
          expect(data.name).toEqual('Name');
        });

        const req = backend.expectOne(`${entityUrl}1`);
        expect(req.request.method).toBe('GET');
        req.flush(entities[0]);
      })
    ));

    it('should get entity by id catchError when the httpClient DELETE throws an error', waitForAsync(
      inject([EntityService, HttpTestingController], (service: EntityService, backend: HttpTestingController) => {
        const errors = [];
        service.getById<Entity>('1').subscribe({
          error: result => {
            errors.push(result);
          }
        });
        const req = backend.expectOne(`${entityUrl}1`);
        const message = 'Server Error';
        const status = 500;
        req.flush(null, { status: status, statusText: `${message}` });

        expect(errors.length).toEqual(1);
        expect(req.request.method).toBe('GET');
        expect(req.request.url).toEqual(`${entityUrl}1`);
      })
    ));
  });

  describe('add', () => {
    it('should create Entity', waitForAsync(
      inject([EntityService, HttpTestingController], (service: EntityService, backend: HttpTestingController) => {
        const entities: Entity[] = [{ id: '1', name: 'Name' }];

        service.add<Entity>(entities[0]).subscribe(data => {
          expect(data).toBeDefined();
          expect(data.name).toEqual(entities[0].name);
        });

        const req = backend.expectOne(entityUrl);
        expect(req.request.method).toBe('POST');
        req.flush(entities[0]);
      })
    ));

    it('should create Entity catchError when the httpClient DELETE throws an error', waitForAsync(
      inject([EntityService, HttpTestingController], (service: EntityService, backend: HttpTestingController) => {
        const entities: Entity[] = [{ id: '1', name: 'Name' }];
        const errors = [];
        service.add<Entity>(entities[0]).subscribe({
          error: result => {
            errors.push(result);
          }
        });
        const req = backend.expectOne(entityUrl);
        const message = 'Server Error';
        const status = 404;
        req.flush(null, { status: status, statusText: `${message}` });

        expect(errors.length).toEqual(1);
        expect(req.request.method).toBe('POST');
        expect(req.request.url).toEqual(entityUrl);
      })
    ));
  });

  describe('update', () => {
    it('should update Entity', waitForAsync(
      inject([EntityService, HttpTestingController], (service: EntityService, backend: HttpTestingController) => {
        const patch = new JsonPatch();
        patch.replace('name', 'Name');

        service.update('1', patch).subscribe(() => {});

        // NO ending /; url ends w/ /
        const req = backend.expectOne(`${entityUrl}1`);
        expect(req.request.method).toBe('PATCH');
        // Flush anything but undefined
        req.flush(null);
      })
    ));

    it('should update Entity catchError when the httpClient DELETE throws an error', waitForAsync(
      inject([EntityService, HttpTestingController], (service: EntityService, backend: HttpTestingController) => {
        const patch = new JsonPatch();
        patch.replace('name', 'Name');
        const errors = [];
        service.update('1', patch).subscribe({
          error: result => {
            errors.push(result);
          }
        });
        const req = backend.expectOne(`${entityUrl}1`);
        const message = 'Server Error';
        const status = 500;
        req.flush(null, { status: status, statusText: `${message}` });

        expect(errors.length).toEqual(1);
        expect(req.request.method).toBe('PATCH');
        expect(req.request.url).toEqual(`${entityUrl}1`);
      })
    ));
  });

  describe('patch', () => {
    it('should update Entity with List of strings catchError when the httpClient DELETE throws an error', waitForAsync(
      inject([EntityService, HttpTestingController], (service: EntityService, backend: HttpTestingController) => {
        let patch :string[] = [];
        patch.push('name', 'Name');
        const errors = [];
        service.patch('1', patch).subscribe({
          error: result => {
            errors.push(result);
          }
        });
        const req = backend.expectOne(`${entityUrl}1`);
        const message = 'Server Error';
        const status = 500;
        req.flush(null, { status: status, statusText: `${message}` });

        expect(errors.length).toEqual(1);
        expect(req.request.method).toBe('PATCH');
        expect(req.request.url).toEqual(`${entityUrl}1`);
      })
    ));
  });

  describe('delete', () => {
    it('should delete Entity', waitForAsync(
      inject([EntityService, HttpTestingController], (service: EntityService, backend: HttpTestingController) => {
        service.delete('1').subscribe(() => {});

        // NO ending /
        const req = backend.expectOne(`${entityUrl}1`);
        expect(req.request.method).toBe('DELETE');
        // Flush anything valid
        req.flush(null);
      })
    ));

    it('should delete Entity catchError when the httpClient DELETE throws an error', waitForAsync(
      inject([EntityService, HttpTestingController], (service: EntityService, backend: HttpTestingController) => {
        const errors = [];
        service.delete('1').subscribe({
          error: result => {
            errors.push(result);
          }
        });
        const req = backend.expectOne(`${entityUrl}1`);
        const message = 'Server Error';
        const status = 500;
        req.flush(null, { status: status, statusText: `${message}` });

        expect(errors.length).toEqual(1);
        expect(req.request.method).toBe('DELETE');
        expect(req.request.url).toEqual(`${entityUrl}1`);
      })
    ));
  });

  describe('restore', () => {
    it('should restore Entity', waitForAsync(
      inject([EntityService, HttpTestingController], (service: EntityService, backend: HttpTestingController) => {
        service.restore('1').subscribe(() => {});

        // NO ending /
        const req = backend.expectOne(`${entityUrl}1/restore`);
        expect(req.request.method).toBe('GET');
        // Flush anything valid
        req.flush(null);
      })
    ));
  });
});

// JsonPatch tests grouped by method
describe(JsonPatch.name, () => {
  describe('general', () => {
    it('should create', () => {
      const patch = new JsonPatch();
      expect(patch).toBeDefined();
      expect(patch.items.length).toBe(0);
    });
  });

  describe('add', () => {
    it('should add', () => {
      const patch = new JsonPatch();
      patch.add('/name', 'Name');
      expect(patch.items.length).toBe(1);
      expect(patch.items[0]['op']).toBe('add');
      expect(patch.items[0]['path']).toBe('/name');
      expect(patch.items[0]['value']).toBe('Name');
    });
  });

  describe('replace', () => {
    it('should replace', () => {
      const patch = new JsonPatch();
      patch.replace('name', 'Name');
      expect(patch.items[0]['op']).toBe('replace');
      expect(patch.items[0]['path']).toBe('/name');
      expect(patch.items[0]['value']).toBe('Name');
    });
  });

  describe('remove', () => {
    it('should remove', () => {
      const patch = new JsonPatch();
      patch.remove('name');
      expect(patch.items[0]['op']).toBe('remove');
      expect(patch.items[0]['path']).toBe('/name');
      expect(patch.items[0]['value']).toBeUndefined();
    });
  });

  describe('move', () => {
    it('should move', () => {
      const patch = new JsonPatch();
      patch.move('name', 'code');
      expect(patch.items[0]['op']).toBe('move');
      expect(patch.items[0]['from']).toBe('/code');
      expect(patch.items[0]['path']).toBe('/name');
    });
  });

  describe('getReplacePatchItemByFieldName', () => {
    it('should getReplacePatchItemByFieldName', () => {
      const patch = new JsonPatch();
      patch.replace('name', 'value');
      expect(patch.getReplacePatchItemByFieldName("name")).toBeDefined();
    });
  });
});

// MockCrudService suite reorganized into method-level describes and stub coverage test tagged
describe(MockCrudService.name, () => {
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

  // Don't forget the ending /
  const entityUrl = 'http://localhost:49792/costlibraries/entities/';

  describe('get', () => {
    it('should get entities using EntityService', waitForAsync(
      inject([EntityService, HttpTestingController], (service: EntityService, backend: HttpTestingController) => {
        const entities: Entity[] = [{ id: '1', name: 'Name' }];

        service.get<Entity[]>().subscribe(data => {
          expect(data.length).toBe(1);
          expect(data).toEqual(entities);
        });

        const req = backend.expectOne(entityUrl);
        expect(req.request.method).toBe('GET');
        req.flush(entities);
      })
    ));
  });

  describe('getById', () => {
    it('should get entity by id using EntityService', waitForAsync(
      inject([EntityService, HttpTestingController], (service: EntityService, backend: HttpTestingController) => {
        const entities: Entity[] = [{ id: '1', name: 'Name' }];

        service.getById<Entity>('1').subscribe(data => {
          expect(data.id).toBe('1');
          expect(data.name).toEqual('Name');
        });

        const req = backend.expectOne(`${entityUrl}1`);
        expect(req.request.method).toBe('GET');
        req.flush(entities[0]);
      })
    ));
  });

  describe('add', () => {
    it('should create Entity', waitForAsync(
      inject([EntityService, HttpTestingController], (service: EntityService, backend: HttpTestingController) => {
        const entities: Entity[] = [{ id: '1', name: 'Name' }];

        service.add<Entity>(entities[0]).subscribe(data => {
          expect(data).toBeDefined();
          expect(data.name).toEqual(entities[0].name);
        });

        const req = backend.expectOne(entityUrl);
        expect(req.request.method).toBe('POST');
        req.flush(entities[0]);
      })
    ));
  });

  describe('update', () => {
    it('should update Entity', waitForAsync(
      inject([EntityService, HttpTestingController], (service: EntityService, backend: HttpTestingController) => {
        const patch = new JsonPatch();
        patch.replace('name', 'Name');

        service.update('1', patch).subscribe(() => {});

        // NO ending /; url ends w/ /
        const req = backend.expectOne(`${entityUrl}1`);
        expect(req.request.method).toBe('PATCH');
        // Flush anything but undefined
        req.flush(null);
      })
    ));
  });

  describe('delete', () => {
    it('should delete Entity', waitForAsync(
      inject([EntityService, HttpTestingController], (service: EntityService, backend: HttpTestingController) => {
        service.delete('1').subscribe(() => {});

        // NO ending /
        const req = backend.expectOne(`${entityUrl}1`);
        expect(req.request.method).toBe('DELETE');
        // Flush anything valid
        req.flush(null);
      })
    ));
  });

  describe('restore', () => {
    it('should restore Entity', waitForAsync(
      inject([EntityService, HttpTestingController], (service: EntityService, backend: HttpTestingController) => {
        service.restore('1').subscribe(() => {});

        // NO ending /
        const req = backend.expectOne(`${entityUrl}1/restore`);
        expect(req.request.method).toBe('GET');
        // Flush anything valid
        req.flush(null);
      })
    ));
  });

  describe('general', () => {
    it('should CrudServiceStub coverage', () => { // COVERAGE_ONLY
      const stub = new CrudServiceStub();
      stub.get();
      stub.getDeleted();
      stub.getById(undefined);
      stub.add(undefined);
      stub.delete(undefined);
      stub.update(undefined, undefined);
      stub.patch(undefined, undefined);
      stub.delete(undefined);
      stub.restore(undefined);
      expect(stub.get()).toBeDefined();
    });
  });

});

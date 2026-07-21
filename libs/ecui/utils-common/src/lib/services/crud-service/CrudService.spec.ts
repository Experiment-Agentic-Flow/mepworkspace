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
    jest.resetAllMocks();
    TestBed.configureTestingModule({
      imports: [HttpClientModule, HttpClientTestingModule],
      providers: [EntityService],
    });
  });

  // Test controller intercepts HTTP calls, hence you need to mock their responses, and no need to run API on your box.
  afterEach(inject([HttpTestingController], (backend: HttpTestingController) => {
    backend.verify();
  }));

  // Don't forget the ending /
  const entityUrl = 'http://localhost:49792/costlibraries/entities/';

  describe('get', () => {
    it('should return entities when get is called', waitForAsync(
      inject([EntityService, HttpTestingController], (service: EntityService, backend: HttpTestingController) => {
        const entities: Entity[] = [{ id: '1', name: 'Name' }];

        service.get<Entity[]>().subscribe((data) => {
          expect(data.length).toBe(1);
          expect(data).toEqual(entities);
        });

        const req = backend.expectOne(entityUrl);
        expect(req.request.method).toBe('GET');
        expect(req.request.url).toEqual(entityUrl);
        req.flush(entities);
      })
    ));
  });

  describe('getById', () => {
    it('should return entity with matching id and name when getById is called with valid id', waitForAsync(
      inject([EntityService, HttpTestingController], (service: EntityService, backend: HttpTestingController) => {
        const entities: Entity[] = [{ id: '1', name: 'Name' }];

        service.getById<Entity>('1').subscribe((data) => {
          expect(data.id).toBe('1');
          expect(data.name).toEqual('Name');
        });

        const req = backend.expectOne(`${entityUrl}1`);
        expect(req.request.method).toBe('GET');
        expect(req.request.url).toEqual(`${entityUrl}1`);
        req.flush(entities[0]);
      })
    ));

    it('should propagate error when getById request fails with server error', waitForAsync(
      inject([EntityService, HttpTestingController], (service: EntityService, backend: HttpTestingController) => {
        const errors = [];
        service.getById<Entity>('1').subscribe({
          error: (result) => {
            errors.push(result);
          },
        });
        const req = backend.expectOne(`${entityUrl}1`);
        const message = 'Server Error';
        const status = 500;
        req.flush(null, { status: status, statusText: `${message}` });

        expect(errors.length).toEqual(1);
        expect(errors[0].status).toBe(500);
        expect(req.request.method).toBe('GET');
        expect(req.request.url).toEqual(`${entityUrl}1`);
      })
    ));
  });

  describe('add', () => {
    it('should return created entity with matching properties when add is called', waitForAsync(
      inject([EntityService, HttpTestingController], (service: EntityService, backend: HttpTestingController) => {
        const entities: Entity[] = [{ id: '1', name: 'Name' }];

        service.add<Entity>(entities[0]).subscribe((data) => {
          expect(data).toBeDefined();
          expect(data.id).toEqual(entities[0].id);
          expect(data.name).toEqual(entities[0].name);
        });

        const req = backend.expectOne(entityUrl);
        expect(req.request.method).toBe('POST');
        expect(req.request.url).toEqual(entityUrl);
        expect(req.request.body).toEqual(entities[0]);
        req.flush(entities[0]);
      })
    ));

    it('should propagate error when add request fails with not found error', waitForAsync(
      inject([EntityService, HttpTestingController], (service: EntityService, backend: HttpTestingController) => {
        const entities: Entity[] = [{ id: '1', name: 'Name' }];
        const errors = [];
        service.add<Entity>(entities[0]).subscribe({
          error: (result) => {
            errors.push(result);
          },
        });
        const req = backend.expectOne(entityUrl);
        const message = 'Not Found';
        const status = 404;
        req.flush(null, { status: status, statusText: `${message}` });

        expect(errors.length).toEqual(1);
        expect(errors[0].status).toBe(404);
        expect(req.request.method).toBe('POST');
        expect(req.request.url).toEqual(entityUrl);
      })
    ));
  });

  describe('update', () => {
    it('should send PATCH request with correct body when update is called', waitForAsync(
      inject([EntityService, HttpTestingController], (service: EntityService, backend: HttpTestingController) => {
        const patch = new JsonPatch();
        patch.replace('name', 'Name');

        service.update('1', patch).subscribe(() => {});

        const req = backend.expectOne(`${entityUrl}1`);
        expect(req.request.method).toBe('PATCH');
        expect(req.request.url).toEqual(`${entityUrl}1`);
        expect(req.request.body).toEqual(patch.items);
        req.flush(null);
      })
    ));

    it('should propagate error when update request fails with server error', waitForAsync(
      inject([EntityService, HttpTestingController], (service: EntityService, backend: HttpTestingController) => {
        const patch = new JsonPatch();
        patch.replace('name', 'Name');
        const errors = [];
        service.update('1', patch).subscribe({
          error: (result) => {
            errors.push(result);
          },
        });
        const req = backend.expectOne(`${entityUrl}1`);
        const message = 'Server Error';
        const status = 500;
        req.flush(null, { status: status, statusText: `${message}` });

        expect(errors.length).toEqual(1);
        expect(errors[0].status).toBe(500);
        expect(req.request.method).toBe('PATCH');
        expect(req.request.url).toEqual(`${entityUrl}1`);
      })
    ));
  });

  describe('patch', () => {
    it('should send PATCH request with ids array when patch is called with string list', waitForAsync(
      inject([EntityService, HttpTestingController], (service: EntityService, backend: HttpTestingController) => {
        const ids: string[] = ['id1', 'id2'];

        service.patch('1', ids).subscribe(() => {});

        const req = backend.expectOne(`${entityUrl}1`);
        expect(req.request.method).toBe('PATCH');
        expect(req.request.url).toEqual(`${entityUrl}1`);
        expect(req.request.body).toEqual(ids);
        req.flush(null);
      })
    ));

    it('should propagate error when patch request fails with server error', waitForAsync(
      inject([EntityService, HttpTestingController], (service: EntityService, backend: HttpTestingController) => {
        const patchIds: string[] = ['name', 'Name'];
        const errors = [];
        service.patch('1', patchIds).subscribe({
          error: (result) => {
            errors.push(result);
          },
        });
        const req = backend.expectOne(`${entityUrl}1`);
        const message = 'Server Error';
        const status = 500;
        req.flush(null, { status: status, statusText: `${message}` });

        expect(errors.length).toEqual(1);
        expect(errors[0].status).toBe(500);
        expect(req.request.method).toBe('PATCH');
        expect(req.request.url).toEqual(`${entityUrl}1`);
      })
    ));
  });

  describe('delete', () => {
    it('should send DELETE request when delete is called with valid id', waitForAsync(
      inject([EntityService, HttpTestingController], (service: EntityService, backend: HttpTestingController) => {
        service.delete('1').subscribe(() => {});

        const req = backend.expectOne(`${entityUrl}1`);
        expect(req.request.method).toBe('DELETE');
        expect(req.request.url).toEqual(`${entityUrl}1`);
        req.flush(null);
      })
    ));

    it('should propagate error when delete request fails with server error', waitForAsync(
      inject([EntityService, HttpTestingController], (service: EntityService, backend: HttpTestingController) => {
        const errors = [];
        service.delete('1').subscribe({
          error: (result) => {
            errors.push(result);
          },
        });
        const req = backend.expectOne(`${entityUrl}1`);
        const message = 'Server Error';
        const status = 500;
        req.flush(null, { status: status, statusText: `${message}` });

        expect(errors.length).toEqual(1);
        expect(errors[0].status).toBe(500);
        expect(req.request.method).toBe('DELETE');
        expect(req.request.url).toEqual(`${entityUrl}1`);
      })
    ));
  });

  describe('restore', () => {
    it('should send GET request to restore endpoint when restore is called with valid id', waitForAsync(
      inject([EntityService, HttpTestingController], (service: EntityService, backend: HttpTestingController) => {
        service.restore('1').subscribe(() => {});

        const req = backend.expectOne(`${entityUrl}1/restore`);
        expect(req.request.method).toBe('GET');
        expect(req.request.url).toEqual(`${entityUrl}1/restore`);
        req.flush(null);
      })
    ));
  });
});

// JsonPatch tests grouped by method
describe(JsonPatch.name, () => {
  it('should create an empty patch when instantiated', () => {
    const patch = new JsonPatch();
    expect(patch).toBeDefined();
    expect(patch.items.length).toBe(0);
  });

  describe('add', () => {
    it('should add item with op, path and value when add is called', () => {
      const patch = new JsonPatch();
      patch.add('/name', 'Name');
      expect(patch.items.length).toBe(1);
      expect(patch.items[0]['op']).toBe('add');
      expect(patch.items[0]['path']).toBe('/name');
      expect(patch.items[0]['value']).toBe('Name');
    });
  });

  describe('replace', () => {
    it('should add item with replace op, prefixed path and value when replace is called', () => {
      const patch = new JsonPatch();
      patch.replace('name', 'Name');
      expect(patch.items[0]['op']).toBe('replace');
      expect(patch.items[0]['path']).toBe('/name');
      expect(patch.items[0]['value']).toBe('Name');
    });
  });

  describe('remove', () => {
    it('should add item with remove op and prefixed path when remove is called', () => {
      const patch = new JsonPatch();
      patch.remove('name');
      expect(patch.items[0]['op']).toBe('remove');
      expect(patch.items[0]['path']).toBe('/name');
      expect(patch.items[0]['value']).toBeUndefined();
    });
  });

  describe('move', () => {
    it('should add item with move op, from path and target path when move is called', () => {
      const patch = new JsonPatch();
      patch.move('name', 'code');
      expect(patch.items[0]['op']).toBe('move');
      expect(patch.items[0]['from']).toBe('/code');
      expect(patch.items[0]['path']).toBe('/name');
    });
  });

  describe('getReplacePatchItemByFieldName', () => {
    it('should return the replace item matching the given field name when field exists', () => {
      const patch = new JsonPatch();
      patch.replace('name', 'value');
      const item = patch.getReplacePatchItemByFieldName('name');
      expect(item).toBeDefined();
      expect(item['op']).toBe('replace');
      expect(item['path']).toBe('/name');
      expect(item['value']).toBe('value');
    });

    it('should return undefined when no replace item exists for the given field name', () => {
      const patch = new JsonPatch();
      patch.replace('name', 'value');
      expect(patch.getReplacePatchItemByFieldName('nonexistent')).toBeUndefined();
    });
  });
});

// MockCrudService suite tests the in-memory mock (no HTTP needed)
describe(MockCrudService.name, () => {
  let service: MockCrudService;

  beforeEach(() => {
    jest.resetAllMocks();
    service = new MockCrudService();
  });

  describe('get', () => {
    it('should return observable of undefined when returnErrors is false', () => {
      service.get<Entity[]>().subscribe((data) => {
        expect(data).toBeUndefined();
      });
    });

    it('should propagate error when get is called and returnErrors is true', () => {
      service.returnErrors = true;
      const errors = [];
      service.get().subscribe({ error: (e) => errors.push(e) });
      expect(errors.length).toBe(1);
      expect(errors[0]).toBe('get error');
    });
  });

  describe('getById', () => {
    it('should return observable of undefined when returnErrors is false', () => {
      service.getById<Entity>('1').subscribe((data) => {
        expect(data).toBeUndefined();
      });
    });

    it('should propagate error when getById is called and returnErrors is true', () => {
      service.returnErrors = true;
      const errors = [];
      service.getById('1').subscribe({ error: (e) => errors.push(e) });
      expect(errors.length).toBe(1);
      expect(errors[0]).toBe('getById error');
    });
  });

  describe('add', () => {
    it('should return entity with a generated GUID id and preserve original properties when add is called', () => {
      const entity: Entity = { id: undefined, name: 'Test Entity' };
      service.add<Entity>(entity).subscribe((data) => {
        expect(data).toBeDefined();
        expect(data.name).toBe('Test Entity');
        expect(data.id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i);
      });
      expect(entity.id).toBeUndefined();
    });

    it('should propagate error when add is called and returnErrors is true', () => {
      service.returnErrors = true;
      const errors = [];
      service.add({}).subscribe({ error: (e) => errors.push(e) });
      expect(errors.length).toBe(1);
      expect(errors[0]).toBe('add error');
    });
  });

  describe('update', () => {
    it('should return observable of undefined when update is called and returnErrors is false', () => {
      const patch = new JsonPatch();
      patch.replace('name', 'New Name');
      service.update<Entity>('1', patch).subscribe((data) => {
        expect(data).toBeUndefined();
      });
    });

    it('should propagate error when update is called and returnErrors is true', () => {
      service.returnErrors = true;
      const errors = [];
      service.update('1', new JsonPatch()).subscribe({ error: (e) => errors.push(e) });
      expect(errors.length).toBe(1);
      expect(errors[0]).toBe('update error');
    });
  });

  describe('delete', () => {
    it('should return observable of undefined when delete is called and returnErrors is false', () => {
      service.delete('1').subscribe((data) => {
        expect(data).toBeUndefined();
      });
    });

    it('should propagate error when delete is called and returnErrors is true', () => {
      service.returnErrors = true;
      const errors = [];
      service.delete('1').subscribe({ error: (e) => errors.push(e) });
      expect(errors.length).toBe(1);
      expect(errors[0]).toBe('delete error');
    });
  });

  describe('general', () => {
    it('should CrudServiceStub coverage', () => {
      // COVERAGE_ONLY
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

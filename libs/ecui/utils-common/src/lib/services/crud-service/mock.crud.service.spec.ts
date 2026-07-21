import { JsonPatch } from './json-patch';
import { MockCrudService } from './mock.crud.service';

class Entity {
  id: string;
  name: string;
}

describe('MockCrudService', () => {
  let crudService: MockCrudService;

  beforeEach(() => {
    jest.resetAllMocks();
    crudService = new MockCrudService();
  });

  describe('get', () => {
    it('should return undefined when no data', () => {
      // COVERAGE_ONLY
      crudService.get<Entity[]>().subscribe((data) => {
        expect(data).toBeUndefined();
      });
    });

    it('should emit an error when returnErrors is true', () => {
      crudService.returnErrors = true;
      let errorMessage: string;
      crudService.get<Entity[]>().subscribe({
        error: (err) => {
          errorMessage = err;
        },
      });
      expect(errorMessage).toBe('get error');
    });
  });

  describe('getById', () => {
    it('should return undefined when id not found', () => {
      // COVERAGE_ONLY
      crudService.getById<Entity>('1').subscribe((data) => {
        expect(data).toBeUndefined();
      });
    });

    it('should emit an error when returnErrors is true', () => {
      crudService.returnErrors = true;
      let errorMessage: string;
      crudService.getById<Entity>('1').subscribe({
        error: (err) => {
          errorMessage = err;
        },
      });
      expect(errorMessage).toBe('getById error');
    });
  });

  describe('add', () => {
    it('should assign a GUID id and preserve existing properties when entity is added', () => {
      const entity = new Entity();
      entity.name = 'test-entity';
      crudService.add<Entity>(entity).subscribe((data) => {
        expect(data.id).toBeTruthy();
        expect(data.id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i);
        expect(data.name).toBe('test-entity');
        expect(entity.id).toBeUndefined();
      });
    });

    it('should not mutate the original entity when entity is added', () => {
      const entity = new Entity();
      entity.name = 'test-entity';
      crudService.add<Entity>(entity).subscribe((data) => {
        expect(data).not.toBe(entity);
        expect(entity.id).toBeUndefined();
      });
    });

    it('should emit an error when returnErrors is true', () => {
      crudService.returnErrors = true;
      const entity = new Entity();
      let errorMessage: string;
      crudService.add<Entity>(entity).subscribe({
        error: (err) => {
          errorMessage = err;
        },
      });
      expect(errorMessage).toBe('add error');
    });
  });

  describe('update', () => {
    it('should return undefined after update', () => {
      // COVERAGE_ONLY
      crudService.update<Entity>('1', new JsonPatch()).subscribe((data) => {
        expect(data).toBeUndefined();
      });
    });

    it('should emit an error when returnErrors is true', () => {
      crudService.returnErrors = true;
      let errorMessage: string;
      crudService.update<Entity>('1', new JsonPatch()).subscribe({
        error: (err) => {
          errorMessage = err;
        },
      });
      expect(errorMessage).toBe('update error');
    });
  });

  describe('delete', () => {
    it('should return undefined after delete', () => {
      // COVERAGE_ONLY
      crudService.delete('1').subscribe((data) => {
        expect(data).toBeUndefined();
      });
    });

    it('should emit an error when returnErrors is true', () => {
      crudService.returnErrors = true;
      let errorMessage: string;
      crudService.delete('1').subscribe({
        error: (err) => {
          errorMessage = err;
        },
      });
      expect(errorMessage).toBe('delete error');
    });
  });
});

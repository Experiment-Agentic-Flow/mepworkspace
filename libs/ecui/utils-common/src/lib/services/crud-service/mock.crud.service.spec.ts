import { JsonPatch } from './CrudService';
import { MockCrudService } from './mock.crud.service';

class Entity {
  id: string;
  name: string;
}

describe('MockCrudService', () => {
  let crudService: MockCrudService;

  beforeEach(() => {
    crudService = new MockCrudService();
  });

  describe('get', () => {
    it('should return undefined when no data', () => { // COVERAGE_ONLY
      crudService.get<Entity[]>().subscribe(data => {
        expect(data).toBeUndefined();
      });
    });
  });

  describe('getById', () => {
    it('should return undefined when id not found', () => { // COVERAGE_ONLY
      crudService.getById<Entity>('1').subscribe(data => {
        expect(data).toBeUndefined();
      });
    });
  });

  describe('add', () => {
    it('should add and assign id to entity', () => {
      crudService.add<Entity>(new Entity()).subscribe(data => {
        expect(data.id).toBeTruthy();
      });
    });
  });

  describe('update', () => {
    it('should return undefined after update', () => { // COVERAGE_ONLY
      crudService.update<Entity>('1', new JsonPatch()).subscribe(data => {
        expect(data).toBeUndefined();
      });
    });
  });

  describe('delete', () => {
    it('should return undefined after delete', () => { // COVERAGE_ONLY
      crudService.delete('1').subscribe(data => {
        expect(data).toBeUndefined();
      });
    });
  });
});

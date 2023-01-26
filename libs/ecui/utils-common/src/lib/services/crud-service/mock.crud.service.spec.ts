import { JsonPatch } from './CrudService';
import { MockCrudService } from './mock.crud.service';

class Entity {
  id: string;
  name: string;
}

describe(MockCrudService.name, () => {
  let crudService: MockCrudService;

  beforeEach(() => {
    crudService = new MockCrudService();
  });

  it('should get ', () => {
    crudService.get<Entity[]>().subscribe(data => {
      expect(data).toBeUndefined();
    });
  });

  it('should getById ', () => {
    crudService.getById<Entity>('1').subscribe(data => {
      expect(data).toBeUndefined();
    });
  });

  it('should add ', () => {
    crudService.add<Entity>(new Entity()).subscribe(data => {
      expect(data.id).toBeTruthy();
    });
  });

  it('should update ', () => {
    crudService.update<Entity>('1', new JsonPatch()).subscribe(data => {
      expect(data).toBeUndefined();
    });
  });

  it('should delete ', () => {
    crudService.delete('1').subscribe(data => {
      expect(data).toBeUndefined();
    });
  });
});

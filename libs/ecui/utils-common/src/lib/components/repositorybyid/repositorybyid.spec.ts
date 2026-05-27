import { TextInputRules, TextInputRulesCharacterTest } from '../textinputrules/textinputrules';
import { RepositoryById } from './repository-by-id';
import { RepositoryByCode } from './repository-by-code';

describe('RepositoryById', () => {
  let recs: { id: string; name: string; quantity: number }[];

  let repositoryById: RepositoryById<{ id: string; name: string; quantity: number }>;

  beforeEach(() => {
    repositoryById = new RepositoryById<{ id: string; name: string; quantity: number }>(() => {}, () => {});

    recs = [];
    recs.push({ id: '1', name: 'hello5', quantity: 10 });
    recs.push({ id: '2', name: 'hello4', quantity: 20 });
    recs.push({ id: '3', name: 'hello2', quantity: 10 });
    recs.push({ id: '4', name: 'hello3', quantity: 20 });
    recs.push({ id: '5', name: 'hello1', quantity: 30 });

    recs.forEach(rec => repositoryById.add(rec));
  });

  describe('constructor', () => {
    it('should be created', () => { // COVERAGE_ONLY
      expect(repositoryById).toBeTruthy();
    });
  });

  describe('getById', () => {
    it('should get by id', () => {
      const rec = repositoryById.getById('2');

      expect(repositoryById.length).toEqual(recs.length);
      expect(rec.id).toEqual('2');
    });
  });

  describe('add', () => {
    it('should add and update and remove records', () => {
      repositoryById.getAll();

      const lengthBefore = repositoryById.length;
      const rec = { id: '6', name: 'hello1', quantity: 30 };
      const rec2 = { id: undefined, name: 'hello2', quantity: 30 };
      repositoryById.addByKey(rec, rec.id);
      expect(repositoryById.length).toEqual(lengthBefore + 1);

      repositoryById.addByKey(rec2, undefined);
      expect(repositoryById.length).toEqual(lengthBefore + 1);

      // update
      repositoryById.addByKey(rec, rec.id);
      expect(repositoryById.length).toEqual(lengthBefore + 1);

      repositoryById.getAll();

      repositoryById.removeById(rec.id);
      expect(repositoryById.length).toEqual(lengthBefore);

      // replace
      repositoryById.fieldNameOfKey = undefined;
      expect(repositoryById.add(rec)).toBeFalsy();

      repositoryById.fieldNameOfKey = 'code';
      expect(repositoryById.add(rec)).toBeFalsy();

      repositoryById = new RepositoryById(() => {}, () => {});
      repositoryById.addByKey(rec2, undefined);
      expect(repositoryById.length).toEqual(0);
    });
  });

  describe('getAll', () => {
    it('should get all the records from repository', () => {
      const allrecs = repositoryById.getAll();

      expect(repositoryById.length).toEqual(allrecs.length);
    });
  });

  describe('clear', () => {
    it('should clear repository', () => {
      repositoryById.filter(() => true);
      repositoryById.getAll();
      repositoryById.clear();

      expect(repositoryById.length).toEqual(0);
      expect(repositoryById.find(rec => rec.id === '1')).toBeUndefined();
      repositoryById.forEach(() => {});

      repositoryById.load([{ id: '1', name: 'hello5', quantity: 10 }]);
    });
  });

  describe('find', () => {
    it('should get firstOrDefault from repository', () => {
      let found = repositoryById.find(rec => rec.id === '1');
      expect(found).toBeTruthy();

      found = repositoryById.find(rec => rec.id === '99');
      expect(found).toBeFalsy();
    });
  });

  describe('getByCode', () => {
    it('should get repository By Code and remove it when records exist', () => {
      const repositoryByCode = new RepositoryByCode();
      expect(repositoryByCode).toBeTruthy();

      const rec = { code: 'hello', value: 30 };
      repositoryByCode.add(rec);
      expect(repositoryByCode.length).toBe(1);
      const found = repositoryByCode.getByCode('hello');
      expect(found).toBeTruthy();
      repositoryByCode.removeByCode('hello');
      expect(repositoryByCode.length).toBe(0);

      repositoryById.forEach(() => {});
      repositoryById.find(() => true);

      expect(repositoryById.getAll().length).toEqual(5);
    });
  });

  describe('general', () => {
    it('should create TextInputRules instances when constructed', () => { // COVERAGE_ONLY
      let text = new TextInputRules(1, 5, TextInputRulesCharacterTest.isAlphaNumericSpecials);
      expect(text).toBeDefined();

      text = new TextInputRules(1, 5);
      expect(text).toBeDefined();
    });
  });
});

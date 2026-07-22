import { TextInputRules, TextInputRulesCharacterTest } from '../textinputrules/textinputrules';
import { RepositoryById } from './repository-by-id';
import { RepositoryByCode } from './repository-by-code';

describe('RepositoryById', () => {
  let recs: { id: string; name: string; quantity: number }[];

  let repositoryById: RepositoryById<{ id: string; name: string; quantity: number }>;
  let connectOnAddMock: jest.Mock;
  let disconnectOnRemoveMock: jest.Mock;

  beforeEach(() => {
    jest.resetAllMocks();
    connectOnAddMock = jest.fn();
    disconnectOnRemoveMock = jest.fn();
    repositoryById = new RepositoryById<{ id: string; name: string; quantity: number }>(
      connectOnAddMock,
      disconnectOnRemoveMock
    );

    recs = [];
    recs.push({ id: '1', name: 'hello5', quantity: 10 });
    recs.push({ id: '2', name: 'hello4', quantity: 20 });
    recs.push({ id: '3', name: 'hello2', quantity: 10 });
    recs.push({ id: '4', name: 'hello3', quantity: 20 });
    recs.push({ id: '5', name: 'hello1', quantity: 30 });

    recs.forEach((rec) => repositoryById.add(rec));
  });

  describe('constructor', () => {
    it('should be created', () => {
      // COVERAGE_ONLY
      expect(repositoryById).toBeTruthy();
    });
  });

  describe('getById', () => {
    it('should return the matching record with all its fields when the id exists', () => {
      const rec = repositoryById.getById('2');

      expect(repositoryById.length).toEqual(recs.length);
      expect(rec).toEqual({ id: '2', name: 'hello4', quantity: 20 });
    });

    it('should return undefined when the id does not exist in the repository', () => {
      const rec = repositoryById.getById('99');

      expect(rec).toBeUndefined();
    });
  });

  describe('add', () => {
    it('should add a new record, skip records with undefined key, update an existing record, and remove a record when respective operations are performed', () => {
      repositoryById.getAll();

      const lengthBefore = repositoryById.length;
      const rec = { id: '6', name: 'hello1', quantity: 30 };
      const rec2 = { id: undefined, name: 'hello2', quantity: 30 };
      repositoryById.addByKey(rec, rec.id);
      expect(repositoryById.length).toEqual(lengthBefore + 1);
      expect(repositoryById.getById('6')).toEqual(rec);
      expect(connectOnAddMock).toHaveBeenCalledWith(rec);

      repositoryById.addByKey(rec2, undefined);
      expect(repositoryById.length).toEqual(lengthBefore + 1);

      // update — connectOnAdd must NOT fire again for an update
      const callCountBeforeUpdate = connectOnAddMock.mock.calls.length;
      const updatedRec = { id: '6', name: 'updated', quantity: 99 };
      repositoryById.addByKey(updatedRec, updatedRec.id);
      expect(repositoryById.length).toEqual(lengthBefore + 1);
      expect(repositoryById.getById('6')).toEqual(updatedRec);
      expect(connectOnAddMock.mock.calls.length).toEqual(callCountBeforeUpdate);

      repositoryById.getAll();

      repositoryById.removeById(rec.id);
      expect(repositoryById.length).toEqual(lengthBefore);
      expect(repositoryById.getById('6')).toBeUndefined();
      expect(disconnectOnRemoveMock).toHaveBeenCalledWith(updatedRec);

      // replace
      repositoryById.fieldNameOfKey = undefined;
      expect(repositoryById.add(rec)).toBeFalsy();

      repositoryById.fieldNameOfKey = 'code';
      expect(repositoryById.add(rec)).toBeFalsy();

      repositoryById = new RepositoryById(
        () => {},
        () => {}
      );
      repositoryById.addByKey(rec2, undefined);
      expect(repositoryById.length).toEqual(0);
    });
  });

  describe('getAll', () => {
    it('should return all records from the repository when called', () => {
      const allrecs = repositoryById.getAll();

      expect(allrecs.length).toEqual(recs.length);
      expect(allrecs).toEqual(expect.arrayContaining(recs));
    });
  });

  describe('clear', () => {
    it('should remove all records and allow loading new records when clear is called', () => {
      repositoryById.filter(() => true);
      repositoryById.getAll();
      repositoryById.clear();

      expect(repositoryById.length).toEqual(0);
      expect(repositoryById.find((rec) => rec.id === '1')).toBeUndefined();
      repositoryById.forEach(() => {});

      repositoryById.load([{ id: '1', name: 'hello5', quantity: 10 }]);
      expect(repositoryById.length).toEqual(1);
      expect(repositoryById.getById('1')).toEqual({ id: '1', name: 'hello5', quantity: 10 });
    });
  });

  describe('find', () => {
    it('should return the matching record with all its fields when a matching predicate is provided', () => {
      const found = repositoryById.find((rec) => rec.id === '1');

      expect(found).toEqual({ id: '1', name: 'hello5', quantity: 10 });
    });

    it('should return undefined when no record matches the provided predicate', () => {
      const found = repositoryById.find((rec) => rec.id === '99');

      expect(found).toBeUndefined();
    });
  });

  describe('RepositoryByCode', () => {
    it('should add, retrieve by code, and remove records when using RepositoryByCode', () => {
      const repositoryByCode = new RepositoryByCode<{ code: string; value: number }>();
      expect(repositoryByCode).toBeTruthy();

      const rec = { code: 'hello', value: 30 };
      repositoryByCode.add(rec);
      expect(repositoryByCode.length).toBe(1);

      const found = repositoryByCode.getByCode('hello');
      expect(found).toEqual(rec);

      repositoryByCode.removeByCode('hello');
      expect(repositoryByCode.length).toBe(0);
      expect(repositoryByCode.getByCode('hello')).toBeUndefined();

      const collectedItems: { id: string; name: string; quantity: number }[] = [];
      repositoryById.forEach((item) => collectedItems.push(item));
      expect(collectedItems.length).toBe(recs.length);
      expect(collectedItems).toEqual(expect.arrayContaining(recs));

      const foundById = repositoryById.find(() => true);
      expect(foundById).toBeDefined();

      expect(repositoryById.getAll().length).toEqual(5);
    });
  });

  describe('general', () => {
    it('should create TextInputRules instances when constructed', () => {
      // COVERAGE_ONLY
      let text = new TextInputRules(1, 5, TextInputRulesCharacterTest.isAlphaNumericSpecials);
      expect(text).toBeDefined();

      text = new TextInputRules(1, 5);
      expect(text).toBeDefined();
    });
  });
});

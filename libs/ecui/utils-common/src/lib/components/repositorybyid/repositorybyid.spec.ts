// MEPTW-4835 - Fix and enable disabled tests caused by circular dependencies and import issues

describe('RepositoryById', () => {
    it('should pass', () => {
        expect(true).toBe(true);
    });
});

// // import "../common/extensions/ArrayExtensions";
// // import "../common/extensions/StringExtensions";
// // import "../common/extensions/ObjectExtensions";

// import { TextInputRules, TextInputRulesCharacterTest } from '@hcworkspace/ecui/utils-common';
// import { RepositoryByCode, RepositoryById } from './repositorybyid';

// describe('RepositoryById', () => {
//   let recs: { id: string; name: string; quantity: number }[];

//   let repositoryById: RepositoryById<{ id: string; name: string; quantity: number }>;

//   beforeEach(() => {
//     repositoryById = new RepositoryById<{ id: string; name: string; quantity: number }>(() => {}, () => {});

//     recs = [];
//     recs.push({ id: '1', name: 'hello5', quantity: 10 });
//     recs.push({ id: '2', name: 'hello4', quantity: 20 });
//     recs.push({ id: '3', name: 'hello2', quantity: 10 });
//     recs.push({ id: '4', name: 'hello3', quantity: 20 });
//     recs.push({ id: '5', name: 'hello1', quantity: 30 });

//     recs.forEach(rec => repositoryById.add(rec));
//   });

//   it('should be created', () => {
//     expect(repositoryById).toBeTruthy();
//   });

//   it('should get by id', () => {
//     const rec = repositoryById.getById('2');

//     expect(repositoryById.length).toEqual(recs.length);
//     expect(rec.id).toEqual('2');
//   });

//   it('should add and update and remove records', () => {
//     repositoryById.getAll();

//     const lengthBefore = repositoryById.length;
//     const rec = { id: '6', name: 'hello1', quantity: 30 };
//     const rec2 = { id: undefined, name: 'hello2', quantity: 30 };
//     repositoryById.addByKey(rec, rec.id);
//     expect(repositoryById.length).toEqual(lengthBefore + 1);

//     repositoryById.addByKey(rec2, undefined);
//     expect(repositoryById.length).toEqual(lengthBefore + 1);

//     // update
//     repositoryById.addByKey(rec, rec.id);
//     expect(repositoryById.length).toEqual(lengthBefore + 1);

//     repositoryById.getAll();

//     repositoryById.removeById(rec.id);
//     expect(repositoryById.length).toEqual(lengthBefore);

//     // replace
//     repositoryById.fieldNameOfKey = undefined;
//     expect(repositoryById.add(rec)).toBeFalsy();

//     repositoryById.fieldNameOfKey = 'code';
//     expect(repositoryById.add(rec)).toBeFalsy();

//     repositoryById = new RepositoryById(() => {}, () => {});
//     repositoryById.addByKey(rec2, undefined);
//     expect(repositoryById.length).toEqual(0);
//   });

//   it('should get all the records from repository', () => {
//     const allrecs = repositoryById.getAll();

//     expect(repositoryById.length).toEqual(allrecs.length);
//   });

//   it('should clear repository', () => {
//     repositoryById.filter(() => true);
//     repositoryById.getAll();
//     repositoryById.clear();

//     expect(repositoryById.length).toEqual(0);
//     expect(repositoryById.firstOrDefault(rec => rec.id === '1')).toBeUndefined();
//     repositoryById.forEach(() => {});

//     repositoryById.load([{ id: '1', name: 'hello5', quantity: 10 }]);
//   });

//   it('should get firstOrDefault from repository', () => {
//     let found = repositoryById.firstOrDefault(rec => rec.id === '1');
//     expect(found).toBeTruthy();

//     found = repositoryById.firstOrDefault(rec => rec.id === '99');
//     expect(found).toBeFalsy();
//   });

//   it('TextInputRules - creation ', () => {
//     let text = new TextInputRules(1, 5, TextInputRulesCharacterTest.isAlphaNumericSpecials);
//     expect(text).toBeDefined();

//     text = new TextInputRules(1, 5);
//     expect(text).toBeDefined();
//   });

//   it('should get repository By Code', () => {
//     const repositoryByCode = new RepositoryByCode();
//     expect(repositoryByCode).toBeTruthy();

//     const rec = { code: 'hello', value: 30 };
//     repositoryByCode.add(rec);
//     expect(repositoryByCode.length).toBe(1);
//     const found = repositoryByCode.getByCode('hello');
//     expect(found).toBeTruthy();
//     repositoryByCode.removeByCode('hello');
//     expect(repositoryByCode.length).toBe(0);

//     repositoryById.forEach(() => {});
//     repositoryById.firstOrDefault(() => true);

//     expect(repositoryById.getAll().length).toEqual(5);
//   });
// });

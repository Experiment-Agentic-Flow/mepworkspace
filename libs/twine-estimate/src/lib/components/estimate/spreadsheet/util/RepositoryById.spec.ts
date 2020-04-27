import "../common/extensions/ArrayExtensions";
import "../common/extensions/StringExtensions";
import "../common/extensions/ObjectExtensions";


import { RepositoryById } from './RepositoryById';

describe('RepositoryById', () => {
    let recs: { id: string, name: string, quantity: number }[];

    let repositoryById: RepositoryById<{ id: string, name: string, quantity: number }>;
 
    beforeEach(() => {
        repositoryById = new RepositoryById<{ id: string, name: string, quantity: number }>(undefined, undefined);
  
        recs = [];
        recs.push({ id: "1", name: "hello5", quantity: 10 });
        recs.push({ id: "2", name: "hello4", quantity: 20 });
        recs.push({ id: "3", name: "hello2", quantity: 10 });
        recs.push({ id: "4", name: "hello3", quantity: 20 });
        recs.push({ id: "5", name: "hello1", quantity: 30 });

        recs.forEach(rec => repositoryById.add(rec));
    });

    it('should be created', () => {
        const repositoryById = new RepositoryById(undefined, undefined);
        expect(repositoryById).toBeTruthy();
    });

    it('should get by id', () => {
    
        let rec = repositoryById.getById("2");
    
        expect(repositoryById.length).toEqual(recs.length);
        expect(rec.id).toEqual("2");
    });

    it('should add records', () => {
        let lengthBefore = repositoryById.length;
        let rec = { id: "6", name: "hello1", quantity: 30 };
        repositoryById.add(rec);
        expect(repositoryById.length).toEqual(lengthBefore + 1);

        // replace
        //repositoryById.add(rec);
        //expect(repositoryById.length).toEqual(lengthBefore+1);
    });

    it('should getall records', () => {
        let allrecs = repositoryById.getAll();
    
        expect(repositoryById.length).toEqual(allrecs.length);
    });

});


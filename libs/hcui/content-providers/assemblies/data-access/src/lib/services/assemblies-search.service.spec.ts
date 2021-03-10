import { AssemblyDetails } from './../models/assembly-details.model';
import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { AssembliesSearchService } from '../services/assemblies-search.service';

describe('AssembliesSearchService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [AssembliesSearchService],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(AssembliesSearchService);
    expect(subject).toBeDefined();
  });

  it('should perform search on the mock assembly content', () => {
    const subject = TestBed.inject(AssembliesSearchService);
    const emits = [];

    subject.search({ searchWords: 'Service' }).subscribe((searchResults) => emits.push(searchResults));

    expect(emits[0].length).toBeGreaterThan(0);
  });

  it('should return the details of selected assembly', () => {
    const subject = TestBed.inject(AssembliesSearchService);
    const emits = [];

    const assemblyId = '01020002-0200-0500-0001-000404060209';
    subject.getAssemblyDetails(assemblyId).subscribe((assemblyDetails) => emits.push(assemblyDetails));

    //expected Data which is in the mockData files. When service will be called, return data should be mocked also
    const expectedAssemblyDetails: AssemblyDetails = {
      id: assemblyId,
      assemblyName: 'Steel Strut 4 x Beam Clamp + Bolt + Washer',
      components: [
        <any>{
          componentId: "c562041d-7894-4996-bba7-8d31b3f23459",
          quantity: 4,
        },
        <any>{
          componentId: '6c3d7c31-0fee-469f-9970-ebaa58693d5c',
          quantity: 4,
        },
        <any>{
          componentId: 'be0f1c69-98cc-4bbd-9c6c-be7becb2a980',
          quantity: 4,
        },
        <any>{
          componentId: 'd331bb09-977f-445e-ac33-0a056fbc8519',
          quantity: 4,
        },
        <any>{
          componentId: '9b56748c-972f-4981-9330-5fc06ca478f0',
          quantity: 4,
        },
        <any>{
          componentId: 'e695c3f5-f2a1-4767-a8ac-9ecdecf81711',
          quantity: 4,
        },
        <any>{
          componentId: 'd331bb09-977f-445e-ac33-0a056fbc8519',
          quantity: 4,
        },
      ],
    };

    const result = emits[0];
    expect(result).toBeDefined();
    expect(result.id).toEqual(expectedAssemblyDetails.id);
    expect(result.assemblyName).toEqual(expectedAssemblyDetails.assemblyName);
    expect(result.components).toBeDefined();
    expect(result.components.length).toEqual(expectedAssemblyDetails.components.length);
  });
});

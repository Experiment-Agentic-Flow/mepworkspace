import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { AssemblyLibrarySearchService } from '../services/assembly-library-search.service';
import { AssemblyLibraryAssembliesApiService } from './assembly-library-assemblies-api.service';

describe('AssemblyLibraryAssembliesApiService', () => {
  const searchServiceStub = {
    getSeededAssemblies: jest.fn(),
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        AssemblyLibraryAssembliesApiService,
        { provide: AssemblyLibrarySearchService, useValue: searchServiceStub },
      ],
    });
    jest.clearAllMocks();
  });

  it('should create', () => {
    const subject = TestBed.inject(AssemblyLibraryAssembliesApiService);

    expect(subject).toBeTruthy();
  });

  it('should delegate getSeededAssemblies to search service', () => {
    const expected = { totalItems: 1, items: [{ assemblyId: 'a-1' }] } as any;
    searchServiceStub.getSeededAssemblies.mockReturnValue(of(expected));
    const subject = TestBed.inject(AssemblyLibraryAssembliesApiService);
    const emits: any[] = [];

    subject.getSeededAssemblies('list-1', 2, 50).subscribe((result) => emits.push(result));

    expect(searchServiceStub.getSeededAssemblies).toHaveBeenCalledWith('list-1', 2, 50);
    expect(emits[0]).toEqual(expected);
  });

  it('should use default page size when not provided', () => {
    searchServiceStub.getSeededAssemblies.mockReturnValue(of({ totalItems: 0, items: [] } as any));
    const subject = TestBed.inject(AssemblyLibraryAssembliesApiService);

    subject.getSeededAssemblies('list-1', 1).subscribe();

    expect(searchServiceStub.getSeededAssemblies).toHaveBeenCalledWith('list-1', 1, 100);
  });
});

import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { AssemblyTakeoffFacade } from './assembly-takeoff.facade';


describe('AssemblyItemsFacade', () => {

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [AssemblyTakeoffFacade, provideMockStore({})],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('should create', () => {
    const subject = TestBed.inject(AssemblyTakeoffFacade);
    expect(subject).toBeTruthy();
  });
});
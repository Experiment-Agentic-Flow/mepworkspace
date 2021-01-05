import { TestBed, inject } from '@angular/core/testing';
import { MepAuthGuard } from './mep-auth.guard';
import { hot, readFirst } from '@nrwl/angular/testing';
import { MepAuthApi } from '../publicapi/mep-auth-api';
import { RouterTestingModule } from '@angular/router/testing';

describe('MepAuthGuard', () => {
  let gguard: MepAuthGuard;

  const appApi: MepAuthApi = <any> {
    get validAuthentication$() {return ;}

  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        RouterTestingModule
      ],
      providers: [MepAuthGuard,
        { provide: MepAuthApi, useFactory: () => appApi}
      ]
    });

    gguard = TestBed.inject(MepAuthGuard);
  });

  it('should ...', inject([MepAuthGuard], (guard: MepAuthGuard) => {
    expect(guard).toBeTruthy();
  }));

  it('should build a tree', async () => {
    const tree = await readFirst( gguard.buildTree());
    expect(tree).toBeTruthy();
  });

  it('should activate', async() => {
    const testFacade = TestBed.inject(MepAuthApi);
    const validAuthMarbles = hot('a', {a: true});
    const expected$ = hot('d', { d: true });

    spyOnProperty(testFacade, 'validAuthentication$').and.returnValue(validAuthMarbles);
    expect(gguard.canActivate() ).toBeObservable(expected$);
  })

  it('should not activate', async() => {
    const testFacade = TestBed.inject(MepAuthApi);
    const validAuthMarbles = hot('a', {a: false});

    spyOnProperty(testFacade, 'validAuthentication$').and.returnValue(validAuthMarbles);
    expect(  readFirst(gguard.canActivate())).toBeTruthy();
  })

});

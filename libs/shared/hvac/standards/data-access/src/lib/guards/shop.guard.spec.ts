import { TestBed, inject } from '@angular/core/testing';
import { of } from 'rxjs';
import { ShopGuard } from './shop.guard';
import { HvacStandardsFacade } from '../+state/hvac-standards.facade';
import { take } from 'rxjs/operators';
import { hot } from 'jest-marbles';
describe('ShopGuard', () => {
  let subject: ShopGuard;
  let hvacStandardsFacade: HvacStandardsFacade;

  beforeEach(() => {
    const hvacStandardsFacaedStub = <any>{
      get selectedShopId$() {
        return of('');
      }
    };

    TestBed.configureTestingModule({
      providers: [
        ShopGuard,
        { provide: HvacStandardsFacade, useFactory: () => hvacStandardsFacaedStub }
      ],
    });
    subject = TestBed.inject(ShopGuard);

    hvacStandardsFacade = TestBed.inject(HvacStandardsFacade);
  });

  it('should inject the guard', inject([ShopGuard], (guard: ShopGuard) => {
    expect(guard).toBeTruthy();
  }));

  it('should build a tree', () => {
    subject.buildTree('url').pipe(take(1)).subscribe((tree) => {
      expect(tree).toBeTruthy();
    })
  });

  it('should activate', () => {
    const validShopId$ = hot('a', { a: "shopId" });
    const expected$ = hot('d', { d: true });
    
    jest.spyOn(hvacStandardsFacade, 'selectedShopId$', "get").mockReturnValue(validShopId$);

    expect(subject.canActivate()).toBeObservable(expected$);
  });

  it('should not activate, shopId null', () => {
    const invalidShopId$ = hot('a', { a: null });
    const expected$ = hot('d', { d: 'test' });
    
    jest.spyOn(hvacStandardsFacade, 'selectedShopId$', "get").mockReturnValue(invalidShopId$);
    jest.spyOn(subject, 'buildTree').mockImplementation(() => expected$);

    expect(subject.canActivate()).toBeObservable(expected$);
  });

  it('should not activate, shopId empty', () => {
    const invalidShopId$ = hot('a', { a: '' });
    const expected$ = hot('d', { d: 'test' });

    jest.spyOn(hvacStandardsFacade, 'selectedShopId$', "get").mockReturnValue(invalidShopId$);

    jest.spyOn(subject, 'buildTree').mockImplementation(() => expected$);
    expect(subject.canActivate()).toBeObservable(expected$);
  });
});

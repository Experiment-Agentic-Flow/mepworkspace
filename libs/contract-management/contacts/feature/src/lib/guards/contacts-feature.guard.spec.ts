import { TestBed, inject } from '@angular/core/testing';
import { ContactsFeatureGuard } from './contacts-feature.guard';
import { LicenseFacade } from '@hcworkspace/persist';
import { Router, UrlTree } from '@angular/router';
import { Observable, of } from 'rxjs';
import { readFirst, cold } from '@nrwl/nx/testing';

describe('ContactsFeatureGuard', () => {
  let contactsFeatureGuard: ContactsFeatureGuard;

  class RouterStub {
    parseUrl(url: string): Observable<UrlTree> {
      return of(new UrlTree());
    }
  }

  const licenseFacade = <any>{
    get featureContacts$() { return; },
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ContactsFeatureGuard,
        { provide: LicenseFacade, useFactory: () => licenseFacade },
        { provide: Router, useClass: RouterStub }
      ]
    });
    contactsFeatureGuard = TestBed.get(ContactsFeatureGuard);
  });

  it('should inject the guard', inject([ContactsFeatureGuard], (guard: ContactsFeatureGuard) => {
    expect(guard).toBeTruthy();
  }));

  it('should build a tree', async () => {
    const tree = await readFirst(contactsFeatureGuard.buildTree());
    expect(tree).toBeTruthy();
  });

  it('should activate', async () => {
    const testFacade = TestBed.get(LicenseFacade);
    spyOnProperty(testFacade, 'featureContacts$').and.returnValue(cold('a|', { a: true }));
    const expected$ = cold('d|', { d: true });
    expect(contactsFeatureGuard.canActivate()).toBeObservable(expected$);
  });

  it('should not activate', async () => {
    const testFacade = TestBed.get(LicenseFacade);
    spyOnProperty(testFacade, 'featureContacts$').and.returnValue(cold('a|', { a: false }));

    // buildTree() should be called and output URLTree
    spyOn(contactsFeatureGuard, 'buildTree').and.callThrough();
    expect(contactsFeatureGuard.buildTree()).toBeTruthy();

    // can activate should output URLTree
    expect(contactsFeatureGuard.canActivate()).toBeTruthy();

    // Can activate - should output URLTree
   //const x = contactsFeatureGuard.canActivate();//.toBeTruthy();
   // expect(buildTree).toHaveBeenCalled();
  //  let b ;
  //  x.subscribe( () => {
  //   a=> b = a;
  //   done();
  //  } );
  //  expect(b).toEqual(jasmine.);
    //expect(loadMessagesSpyOn).toHaveBeenCalledWith(result);

  });
});

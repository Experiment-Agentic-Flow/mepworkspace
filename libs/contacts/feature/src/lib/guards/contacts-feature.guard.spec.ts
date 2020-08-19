import { TestBed, inject } from '@angular/core/testing';
import { ContactsFeatureGuard } from './contacts-feature.guard';
import { Router, UrlTree } from '@angular/router';
import { Observable, of } from 'rxjs';
import { readFirst, cold } from '@nrwl/angular/testing';
import { StateService } from '../application-services/state.service';

describe('ContactsFeatureGuard', () => {
  let contactsFeatureGuard: ContactsFeatureGuard;

  class RouterStub {
    parseUrl(url: string): Observable<UrlTree> {
      return of(new UrlTree());
    }
  }

  const stateServiceStub = <any>{
    get featureContacts$() { return; },
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ContactsFeatureGuard,
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: Router, useClass: RouterStub }
      ]
    });
    contactsFeatureGuard = TestBed.get(ContactsFeatureGuard);
  });

  it('should build a tree', async () => {
    const tree = await readFirst(contactsFeatureGuard.buildTree());
    expect(tree).toBeTruthy();
  });

  it('should activate if the feature flag is set to true', async () => {
    const stateService = TestBed.get(StateService);
    spyOnProperty(stateService, 'featureContacts$').and.returnValue(cold('a|', { a: true }));
    const expected$ = cold('d|', { d: true });
    expect(contactsFeatureGuard.canActivate()).toBeObservable(expected$);
  });

  it('should not activate if the feature flag is set to false', async () => {
    const stateService = TestBed.get(StateService);
    spyOnProperty(stateService, 'featureContacts$').and.returnValue(cold('a|', { a: false }));

    const expected$ = cold('d|', { d: 'TEST' });
    spyOn(contactsFeatureGuard, 'buildTree').and.callFake(() => expected$);
    expect(contactsFeatureGuard.canActivate()).toBeObservable(expected$);

  });
});

import { inject, TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, UrlTree } from '@angular/router';
import { hot } from 'jasmine-marbles';
import { readFirst } from '@nrwl/angular/testing/src/testing-utils';
import { ItemManagerService } from '@hcworkspace/hcui/item-manager/data-access';
import { Observable, of } from 'rxjs';
import { MyContentGuard } from './my-content.guard';

describe('MyContentFeatureGuard', () => {

    class RouterStub {
        parseUrl(): Observable<UrlTree> {
          return of(new UrlTree());
        }
      }

    beforeEach(() => {
        const mockItemManagerService: ItemManagerService = <any>{
            checkUserPermission: function (id) {
                return of(true)
            }
        };

        TestBed.configureTestingModule({
        providers: [
            MyContentGuard,
            { provide: Router, useClass: RouterStub },
            { provide: ItemManagerService, useFactory: () => mockItemManagerService}
          ]
        }).compileComponents();

        
    });

    it('should inject the guard', inject([MyContentGuard], (myContentGuardd: MyContentGuard) => {
        const subject = TestBed.inject(MyContentGuard);

        expect(subject).toBeTruthy();
    }));

    it('should build a tree', async () => {
        const subject = TestBed.inject(MyContentGuard);

        const tree = await readFirst(subject.buildTree('url'));
        expect(tree).toBeTruthy();
    });

    it('canActivate should activate if no data provided in route snapshot', async () => {
        const subject = TestBed.inject(MyContentGuard);

        const next: ActivatedRouteSnapshot = <any>{
        };

        const expected$ = hot('d|', { d: 'TEST' });
        spyOn(subject, 'buildTree').and.callFake(() => expected$);
        let emits = [];

        subject.canActivate(next).subscribe(x => emits.push(x));

        expect(emits[0]).toEqual(true);
        expect(subject.buildTree).not.toHaveBeenCalled();
    });

    it('canActivate should activate if no id (base path)', () => {
        const subject = TestBed.inject(MyContentGuard);

        const next: ActivatedRouteSnapshot = <any>{
            data: {
                myContentGuard: {
                    redirectTo: 'redirect'
                }
            }
        };

        const emits = [];
        const expected$ = hot('d|', { d: 'TEST' });
        spyOn(subject, 'buildTree').and.callFake(() => expected$);
        subject.canActivate(next).subscribe(e => emits.push(e));

        expect(emits[0]).toEqual(true);
        expect(subject.buildTree).not.toHaveBeenCalled();
    });

    it('canActivate should activate (emit true) if permission check succeeds', () => {
        const subject = TestBed.inject(MyContentGuard);
        
        const itemManagerService = TestBed.inject(ItemManagerService);
        itemManagerService.checkUserPermission = function (id) {
            return of(true)
        };

        const next: ActivatedRouteSnapshot = <any>{
            data: {
                myContentGuard: {
                    redirectTo: 'redirect'
                }
            },
            params: {
                folderId: 'id'
            }
        };

        const emits = [];
        const expected$ = hot('d|', { d: 'TEST' });
        spyOn(subject, 'buildTree').and.callFake(() => expected$);

        subject.canActivate(next).subscribe(e => emits.push(e));

        expect(emits[0]).toEqual(true);
        expect(subject.buildTree).not.toHaveBeenCalled();
    });

    it('canActivate should redirect if permission check fails', () => {
        const subject = TestBed.inject(MyContentGuard);

        const itemManagerService = TestBed.inject(ItemManagerService);
        itemManagerService.checkUserPermission = function (id) {
            return of(false)
        };

        const next: ActivatedRouteSnapshot = <any>{
            data: {
                myContentGuard: {
                    redirectTo: 'redirect'
                }
            },
            params: {
                folderId: 'id'
            }
        };

        const expected$ = hot('d|', { d: 'TEST' });
        spyOn(subject, 'buildTree').and.callFake(() => expected$);
        expect(subject.canActivate(next)).toBeObservable(expected$);
    });

    it('canActivateChild should activate (emit true) if permission check succeeds', () => {
        const subject = TestBed.inject(MyContentGuard);

        // NOTE: default behavior from mockItemManagerService is to pass permission check

        const itemManagerService = TestBed.inject(ItemManagerService);
        itemManagerService.checkUserPermission = function (id) {
            return of(true)
        };
        
        const next: ActivatedRouteSnapshot = <any>{
            data: {
                myContentGuard: {
                    redirectTo: 'redirect'
                }
            },
            params: {
                folderId: 'id'
            }
        };

        const emits = [];
        const expected$ = hot('d|', { d: 'TEST' });
        spyOn(subject, 'buildTree').and.callFake(() => expected$);

        subject.canActivateChild(next).subscribe(e => emits.push(e));

        expect(emits[0]).toEqual(true);
        expect(subject.buildTree).not.toHaveBeenCalled();
    });

    it('canActivateChild should redirect if permission check fails', () => {
        const subject = TestBed.inject(MyContentGuard);

        const itemManagerService = TestBed.inject(ItemManagerService);
        itemManagerService.checkUserPermission = function (id) {
            return of(false)
        };

        const next: ActivatedRouteSnapshot = <any>{
            data: {
                myContentGuard: {
                    redirectTo: 'redirect'
                }
            },
            params: {
                folderId: 'id'
            }
        };

        const emits = [];
        const expected$ = hot('d|', { d: 'TEST' });
        spyOn(subject, 'buildTree').and.callFake(() => expected$);

        subject.canActivateChild(next).subscribe(e => emits.push(e));

        expect(subject.buildTree).toHaveBeenCalledWith('redirect');
    });
});
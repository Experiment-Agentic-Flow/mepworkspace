import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, GuardResult, Router, UrlTree } from '@angular/router';
import { AssembliesFacade } from '@hcworkspace/shared/estimating/content/assembly-library/data-access';
import { ContentList } from '@hcworkspace/shared/estimating/content/assembly-library/model';
import { MockService } from 'ng-mocks';
import { firstValueFrom, Observable, of } from 'rxjs';
import { canActivateAssemblyBuilder } from './assembly-builder.guard';

describe('canActivateAssemblyBuilder', () => {
  let router: Router;
  let assembliesFacade: AssembliesFacade;

  beforeEach(() => {
    router = MockService(Router, {
      parseUrl: (url) => {
        return {
          toString: () => url,
        } as UrlTree;
      },
    });

    assembliesFacade = MockService(AssembliesFacade);

    TestBed.configureTestingModule({
      providers: [
        { provide: AssembliesFacade, useValue: assembliesFacade },
        { provide: Router, useValue: router },
      ],
    });
    router = TestBed.inject(Router);
  });

  it('should activate the route if the selectedList is initialized', async () => {
    const route: ActivatedRouteSnapshot = <any>{
      data: {
        assemblyBuilderGuard: { redirectTo: 'assemblies' },
      },
    };
    assembliesFacade.selectedList$ = of({ id: '1' } as ContentList);

    const result = await TestBed.runInInjectionContext(() =>
      firstValueFrom(canActivateAssemblyBuilder(route, undefined) as Observable<GuardResult>)
    );

    expect(result).toBe(true);
  });

  it('should navigate to redirect route if the selectedList is initialized', async () => {
    const route: ActivatedRouteSnapshot = <any>{
      data: {
        assemblyBuilderGuard: { redirectTo: 'assemblies' },
      },
    };
    assembliesFacade.selectedList$ = of(undefined as ContentList);

    const result = await TestBed.runInInjectionContext(() =>
      firstValueFrom(canActivateAssemblyBuilder(route, undefined) as Observable<GuardResult>)
    );

    expect((result as UrlTree).toString()).toBe('assemblies');
  });
});

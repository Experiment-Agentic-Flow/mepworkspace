import { ActivatedRouteSnapshot, Router, UrlTree } from '@angular/router';
import { AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies-new/data-access';
import { AssemblyBuilderGuard } from '../services/assembly-builder.guard';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { RouterTestingModule } from '@angular/router/testing';
import { TestBed } from '@angular/core/testing';
import { ContentList } from '@hcworkspace/shared/estimating/custom-assemblies-new/model';

describe('AssemblyBuilderGuard', () => {
  let guard: AssemblyBuilderGuard;
  let router: Router;
  let assembliesFacade: AssembliesFacade;

  beforeEach(() => {
    assembliesFacade = MockService(AssembliesFacade);

    TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      providers: [{ provide: AssembliesFacade, useValue: assembliesFacade }],
    });
    guard = TestBed.inject(AssemblyBuilderGuard);
    router = TestBed.inject(Router);
  });

  it('should be created', () => {
    expect(guard).toBeTruthy();
  });

  describe('canActivate', () => {
    it('should activate the route if the selectedList is initialized', (done) => {
      const route: ActivatedRouteSnapshot = <any>{
        data: {
          assemblyBuilderGuard: { redirectTo: 'assemblies-new' },
        },
      };

      assembliesFacade.selectedList$ = of({id: '1'} as ContentList);

      guard.canActivate(route).subscribe((result) => {
        expect(result).toBe(true);
        done();
      });
    });

    it('should navigate to redirect route if the selectedList is initialized', (done) => {
      const route: ActivatedRouteSnapshot = <any>{
        data: {
          assemblyBuilderGuard: { redirectTo: 'assemblies-new' },
        },
      };

      assembliesFacade.selectedList$ = of(undefined as ContentList);

      guard.canActivate(route).subscribe((result) => {
        let expected = router.parseUrl(`assemblies-new`);
        expect(result as UrlTree).toEqual(expected);
        done();
      });
    });
  });
});

import { TestBed } from "@angular/core/testing";
import { AssembliesListDeletionHandler } from "./assemblies-list-deletion-handler";
import { take, of } from "rxjs";
import { AssembliesService } from "@hcworkspace/shared/estimating/custom-assemblies/data-access";
import { MockService } from "ng-mocks";

describe('AssembliesListDeletionHandler', () => {
  let assembliesListDeletionHandler: AssembliesListDeletionHandler;
  let assembliesService: AssembliesService;

  beforeEach(() => {
    assembliesService = MockService(AssembliesService);

    TestBed.configureTestingModule({
      providers: [
        AssembliesListDeletionHandler,
        { provide: AssembliesService, useValue: assembliesService },
      ],
    });

    assembliesListDeletionHandler = TestBed.inject(AssembliesListDeletionHandler);
  });

  it('should be created', () => {
    expect(assembliesListDeletionHandler).toBeTruthy();
  });

  it('canDelete should call hasDesignationsInUse from assemblies service', (done) => {
    jest.spyOn(assembliesService, 'hasDesignationsInUse').mockReturnValue(of(false));

    assembliesListDeletionHandler.canDelete(['id']).pipe(take(1)).subscribe((value) => {
      expect(value).toBe(true);
      done();
    });
  });
});

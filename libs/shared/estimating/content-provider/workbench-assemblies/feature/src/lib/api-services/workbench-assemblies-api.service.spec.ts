import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { WorkbenchAssembliesApiService } from './workbench-assemblies-api.service';
import { WorkbenchAssembliesSearchConfigFactory } from '../search-config/workbench-assemblies-search-config.factory';

describe('WorkbenchAssembliesApiService  ', () => {
  let workbenchAssembliesSearchConfigFactory: WorkbenchAssembliesSearchConfigFactory;

  beforeEach(() => {
    workbenchAssembliesSearchConfigFactory = MockService(WorkbenchAssembliesSearchConfigFactory);

    TestBed.configureTestingModule({
      providers: [
        WorkbenchAssembliesApiService,
        { provide: WorkbenchAssembliesSearchConfigFactory, useValue: workbenchAssembliesSearchConfigFactory },
      ],
    });
  });

  describe('getSearchConfig', () => {
    it('should call getSearchConfig on the WorkbenchAssembliesSearchConfigFactory', () => {
      jest.spyOn(workbenchAssembliesSearchConfigFactory, 'getSearchConfig').mockReturnValue(of(<any>{}));
      const service = TestBed.inject(WorkbenchAssembliesApiService);

      service.getSearchConfig();

      expect(workbenchAssembliesSearchConfigFactory.getSearchConfig).toHaveBeenCalled();
    });
  });

  describe('getDesignationsSearchConfig', () => {
    it('should call getDesignationsSearchConfig on the WorkbenchAssembliesSearchConfigFactory', () => {
      jest.spyOn(workbenchAssembliesSearchConfigFactory, 'getDesignationsSearchConfig').mockReturnValue(of(<any>{}));
      const service = TestBed.inject(WorkbenchAssembliesApiService);

      service.getDesignationsSearchConfig();

      expect(workbenchAssembliesSearchConfigFactory.getDesignationsSearchConfig).toHaveBeenCalled();
    });
  });

  describe('getSpecializedAssembliesSearchConfig', () => {
    it('should call getSpecializedAssembliesSearchConfig on the WorkbenchAssembliesSearchConfigFactory', () => {
      jest
        .spyOn(workbenchAssembliesSearchConfigFactory, 'getSpecializedAssembliesSearchConfig')
        .mockReturnValue(of(<any>{}));
      const service = TestBed.inject(WorkbenchAssembliesApiService);

      service.getSpecializedAssembliesSearchConfig();

      expect(workbenchAssembliesSearchConfigFactory.getSpecializedAssembliesSearchConfig).toHaveBeenCalled();
    });
  });
});

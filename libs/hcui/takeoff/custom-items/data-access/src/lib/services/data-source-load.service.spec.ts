import { TestBed } from '@angular/core/testing';
import { DataSourceLoadService } from './data-source-load.service';

describe('DataSourceLoadService', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('should be created', () => {
    const service: DataSourceLoadService = TestBed.inject(DataSourceLoadService);
    expect(service).toBeTruthy();
  });

  it('should get the load function for the grid', () => {
    const service: DataSourceLoadService = TestBed.inject(DataSourceLoadService);

    expect(service.getLoadFunction()).toEqual(undefined);
  });
});

import { TestBed } from '@angular/core/testing';
import { CustomStoreProviderService } from './custom-store-provider.service';
import { ContentListManagementConfig } from '../config/content-list-management.config';
import { HttpClientTestingModule } from '@angular/common/http/testing';

describe('CustomStoreProviderService', () => {
  const config: ContentListManagementConfig = {
    listManagementURI: '',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [CustomStoreProviderService, { provide: ContentListManagementConfig, useValue: config }],
    });
  });

  it('should be created', () => {
    const customStoreProviderService = TestBed.inject(CustomStoreProviderService);
    expect(customStoreProviderService).toBeTruthy();
  });

  it('should return a CustomStore', () => {
    const customStoreProviderService = TestBed.inject(CustomStoreProviderService);
    const customStore = customStoreProviderService.createCustomStore(() => 'test');
    expect(customStore).toBeTruthy();
  });

  it('should return a CustomStore with a load function that returns an observable that resolves to an array of objects', () => {
    const customStoreProviderService = TestBed.inject(CustomStoreProviderService);
    const customStore = customStoreProviderService.createCustomStore(() => 'test');
    const result = customStore.load({});
    result.then((res) => {
      expect(res).toEqual([]);
    });
  });
});

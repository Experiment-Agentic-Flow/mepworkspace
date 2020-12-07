import { TestBed } from "@angular/core/testing";
import { ContentSearchConfigurationService } from "./content-search-configuration.service";
import { ContentSearchOptions } from "../models/content-search-options";
import { ContentProviderConfig } from "../models/content-provider-config";
class MockProviderConfig extends ContentProviderConfig { }

describe('ContentSearchConfigurationService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        ContentSearchConfigurationService
      ]
    }).compileComponents();
  })

  describe('Content Search Options', () => {
    it('should provide a default set of content search options', () => {
      const subject = TestBed.inject(ContentSearchConfigurationService) as ContentSearchConfigurationService;

      expect(subject.options).toEqual(new ContentSearchOptions());
    });

    it('should allow content search options to be reset to default', () => {
      const subject = TestBed.inject(ContentSearchConfigurationService) as ContentSearchConfigurationService;
      subject.options.searchTerm = 'updated'

      //Act
      subject.resetContentSearchOptions();

      // Assert
      expect(subject.options).toEqual(new ContentSearchOptions());
    });
  });

  describe('Validate Provider Configuration', () => {
    it('should NOT error if the configuration is valid', () => {
      const subject = TestBed.inject(ContentSearchConfigurationService) as ContentSearchConfigurationService;

      const providerConfig = new MockProviderConfig();
      providerConfig.providerName = 'mock-provider'
      providerConfig.searchProvider = <any>{};

      expect(() => subject.validateProviderConfig(providerConfig)).not.toThrowError();
    });

    it('should error when no provider configuration has been specified', () => {
      const subject = TestBed.inject(ContentSearchConfigurationService) as ContentSearchConfigurationService;
      expect(() => subject.validateProviderConfig(undefined)).toThrowError('Invalid provider configuration');
    });

    it('should error when provider configuration does not specify a name for the provider', () => {
      const subject = TestBed.inject(ContentSearchConfigurationService) as ContentSearchConfigurationService;

      const providerConfig = new MockProviderConfig();
      expect(() => subject.validateProviderConfig(providerConfig)).toThrowError(
        'Invalid provider configuration. A name for the provider must be specified'
      );
    });

    it('should error when provider configuration does not specify a search provider', () => {
      const subject = TestBed.inject(ContentSearchConfigurationService) as ContentSearchConfigurationService;

      const providerConfig = new MockProviderConfig();
      providerConfig.providerName = 'MockProvider';

      expect(() => subject.validateProviderConfig(providerConfig)).toThrowError(
        'Invalid provider configuration. No search provider'
      );
    });

    it('should error when provider specifies client pagination, but does not provide runSearchQuery()', () => {
      const subject = TestBed.inject(ContentSearchConfigurationService) as ContentSearchConfigurationService;

      const providerConfig = new MockProviderConfig();
      providerConfig.providerName = 'MockProvider';
      providerConfig.searchProvider = {
        paginationMode: 'client',
        filterCategoriesSupported: true,
        providerType: "MockProviderType"
      }

      expect(() => subject.validateProviderConfig(providerConfig)).toThrowError(
        'Invalid provider configuration. A client provider must be specified'
      );
    });

    it('should error when provider specifies server pagination, but does not provide runPagedSearchQuery()', () => {
      const subject = TestBed.inject(ContentSearchConfigurationService) as ContentSearchConfigurationService;

      const providerConfig = new MockProviderConfig();
      providerConfig.providerName = 'MockProvider';
      providerConfig.searchProvider = {
        paginationMode: 'server',
        filterCategoriesSupported: true,
        providerType: "MockProviderType"

      }

      expect(() => subject.validateProviderConfig(providerConfig)).toThrowError(
        'Invalid provider configuration. A paged provider must be specified'
      );
    });
  });
});

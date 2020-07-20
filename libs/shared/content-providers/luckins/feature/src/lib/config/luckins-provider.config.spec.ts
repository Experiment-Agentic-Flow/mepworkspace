import { TestBed } from '@angular/core/testing';
import { LuckinsSearchProvider } from '../adapters/luckins-search-provider.adapter';
import { LuckinsProviderConfig } from './luckins-provider.config';

describe('LuckinsProviderConfig', () => {

  beforeEach(() => {
    const mockLuckinsSearchProvider = {};
    TestBed.configureTestingModule({
      imports: [
      ],
      providers: [
        LuckinsProviderConfig,
        { provide: LuckinsSearchProvider, useFactory: () => mockLuckinsSearchProvider }
      ]
    });
  });

  it('should create', () => {
    const subject = TestBed.get(LuckinsProviderConfig);
    
    expect(subject).toBeDefined();
  });

  it('should configure the content name', () => {
    const subject = TestBed.get(LuckinsProviderConfig) as LuckinsProviderConfig;
    
    expect(subject.providerName).toBeDefined();
  });

  it('should configure the content search provider', () => {
    const mockAdapter = TestBed.get(LuckinsSearchProvider);
    const subject = TestBed.get(LuckinsProviderConfig) as LuckinsProviderConfig;
    
    expect(subject.searchProvider).toBe(mockAdapter);
  });

  describe('Results Component Configuration', () => {
    it('should display the Catalogue Number column', () => {
      const subject = TestBed.get(LuckinsProviderConfig) as LuckinsProviderConfig;
      
      expect(subject.components.resultsComponent.componentConfig.columnDefinitions).toEqual(jasmine.arrayContaining(
        [{
          dataField: 'catalogueNumber',
          caption: 'Catalogue Number'
        }]
      ));
    });
    it('should display the Description column', () => {
      const subject = TestBed.get(LuckinsProviderConfig) as LuckinsProviderConfig;
      
      expect(subject.components.resultsComponent.componentConfig.columnDefinitions).toEqual(jasmine.arrayContaining(
        [{
          dataField: 'description',
          caption: 'Description'
        }]
      ));
    });
    it('should display the Size column', () => {
      const subject = TestBed.get(LuckinsProviderConfig) as LuckinsProviderConfig;
      
      expect(subject.components.resultsComponent.componentConfig.columnDefinitions).toEqual(jasmine.arrayContaining(
        [{
          dataField: 'size',
          caption: 'Size'
        }]
      ));
    });
    it('should display the Finish column', () => {
      const subject = TestBed.get(LuckinsProviderConfig) as LuckinsProviderConfig;
      
      expect(subject.components.resultsComponent.componentConfig.columnDefinitions).toEqual(jasmine.arrayContaining(
        [{
          dataField: 'finish',
          caption: 'Finish'
        }]
      ));
    });
    it('should display the Price column', () => {
      const subject = TestBed.get(LuckinsProviderConfig) as LuckinsProviderConfig;
      
      expect(subject.components.resultsComponent.componentConfig.columnDefinitions).toEqual(jasmine.arrayContaining(
        [{
          dataField: 'price',
          caption: 'Price (£)',
          cellTextAlign: 'right'
        }]
      ));
    });
    it('should display the Per column', () => {
      const subject = TestBed.get(LuckinsProviderConfig) as LuckinsProviderConfig;
      
      expect(subject.components.resultsComponent.componentConfig.columnDefinitions).toEqual(jasmine.arrayContaining(
        [{
          dataField: 'per',
          caption: 'Per'
        }]
      ));
    });
  });
});

import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { SettingsDataAccessConfig } from '../config/settings.config';
import { GeneralContractorService } from './general-contractor.service';

describe('GeneralContractorService', () => {
  let subject: GeneralContractorService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        GeneralContractorService,
        { provide: SettingsDataAccessConfig, useValue: { corsaApiUrl: 'http://api.test' } as SettingsDataAccessConfig },
      ],
    });

    subject = TestBed.inject(GeneralContractorService);
  });

  it('should return filtered mock general contractors when search is called with a name filter', () => {
    // Arrange
    let result: { id: string; name: string }[] | undefined;

    // Act
    subject.searchGeneralContractors('Alpha').subscribe((items) => {
      result = items;
    });

    // Assert
    expect(result).toEqual([
      { id: 'gc-1', name: 'Alpha Mechanical' },
      { id: 'gc-2', name: 'Alpha Electric' },
    ]);
  });

  it('should return all mock general contractors when search is called without a name filter', () => {
    // Arrange
    let result: { id: string; name: string }[] | undefined;

    // Act
    subject.searchGeneralContractors().subscribe((items) => {
      result = items;
    });

    // Assert
    expect(result).toEqual([
      { id: 'gc-1', name: 'Alpha Mechanical' },
      { id: 'gc-2', name: 'Alpha Electric' },
      { id: 'gc-3', name: 'Beta Plumbing' },
    ]);
  });

  it('should return all mock general contractors when the filter is blank', () => {
    // Arrange
    let result: { id: string; name: string }[] | undefined;

    // Act
    subject.searchGeneralContractors('   ', 'settings.general-contractor-list').subscribe((items) => {
      result = items;
    });

    // Assert
    expect(result).toEqual([
      { id: 'gc-1', name: 'Alpha Mechanical' },
      { id: 'gc-2', name: 'Alpha Electric' },
      { id: 'gc-3', name: 'Beta Plumbing' },
    ]);
  });

  it('should create a mock general contractor when createGeneralContractor is called', () => {
    // Arrange
    let result: { id: string; name: string } | undefined;

    // Act
    subject.createGeneralContractor('Alpha Mechanical').subscribe((item) => {
      result = item;
    });

    // Assert
    expect(result).toEqual({ id: 'mock-alpha-mechanical', name: 'Alpha Mechanical' });
  });

  describe('when useMockData is false', () => {
    beforeEach(() => {
      Object.defineProperty(subject, 'useMockData', { value: false });
    });

    it('should return an empty array from searchGeneralContractors when useMockData is false', () => {
      // Arrange
      let result: { id: string; name: string }[] | undefined;

      // Act
      subject.searchGeneralContractors('Alpha').subscribe((items) => {
        result = items;
      });

      // Assert
      expect(result).toEqual([]);
    });

    it('should return a placeholder object from createGeneralContractor when useMockData is false', () => {
      // Arrange
      let result: { id: string; name: string } | undefined;

      // Act
      subject.createGeneralContractor('Beta Plumbing').subscribe((item) => {
        result = item;
      });

      // Assert
      expect(result).toEqual({ id: 'mock-beta-plumbing', name: 'Beta Plumbing' });
    });
  });
});

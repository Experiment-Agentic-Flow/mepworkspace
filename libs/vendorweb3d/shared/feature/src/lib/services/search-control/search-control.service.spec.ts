import { TestBed } from '@angular/core/testing';
import { SearchControlService } from './search-control.service';

describe('SearchControlService', () => {
  let service: SearchControlService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [SearchControlService],
    });

    service = TestBed.inject(SearchControlService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should have an initial ignoreToggle value of false', () => {
    let currentValue: boolean;
    service.ignoreToggle.subscribe((value) => (currentValue = value));
    expect(currentValue).toBe(false);
  });

  it('should set ignoreToggle to true', () => {
    service.setIgnoreToggle(true);
    let currentValue: boolean;
    service.ignoreToggle.subscribe((value) => (currentValue = value));
    expect(currentValue).toBe(true);
  });

  it('should set ignoreToggle to false', () => {
    service.setIgnoreToggle(true);
    service.setIgnoreToggle(false);
    let currentValue: boolean;
    service.ignoreToggle.subscribe((value) => (currentValue = value));
    expect(currentValue).toBe(false);
  });
});

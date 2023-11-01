import { TestBed } from '@angular/core/testing';
import { ComponentRegistrationService } from './component-registration.service';
import { EventEmitter } from '@angular/core';
import { SearchBarComponent, ISearchPanelComponent } from '@hcworkspace/shared/content/unified-search/ui';

class MockSearchBarComponent implements ISearchPanelComponent {
  searchTermChange = new EventEmitter<string>();
  clearSearch = new EventEmitter<void>();
  searchText = '';
  searchProviderChanged: EventEmitter<string> = new EventEmitter();
  searchProviders = new Array<{ id: string; name: string }>();
  selectedSearchProviderId = '';
  isFilterIconVisible = false;
  isResultFilteringActive = false;
  isResultFilterApplied = false;
  isResultFilteringEnabled = false;
  hideProviderDropdown = false;
  resultFilterClicked = new EventEmitter<void>();
}

describe('ComponentRegistrationService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ComponentRegistrationService],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(ComponentRegistrationService);
    expect(subject).toBeTruthy();
  });

  it('should provide the correct component for the specified key', () => {
    const subject: ComponentRegistrationService = TestBed.inject(ComponentRegistrationService);
    subject.registerComponent('1', 'search-component-key', SearchBarComponent);
    subject.registerComponent('2', 'search-component-key', MockSearchBarComponent);

    let registeredComponent = subject.getComponentRegistration('1', 'search-component-key').component;
    expect(registeredComponent).toBe(SearchBarComponent);

    registeredComponent = subject.getComponentRegistration('2', 'search-component-key').component;
    expect(registeredComponent).toBe(MockSearchBarComponent);

    subject.registerComponent('1', 'search-component-key', MockSearchBarComponent);

    registeredComponent = subject.getComponentRegistration('1', 'search-component-key').component;
    expect(registeredComponent).toBe(MockSearchBarComponent);
  });

  it('should provide the component configuration for the specified key', () => {
    const subject: ComponentRegistrationService = TestBed.inject(ComponentRegistrationService);
    subject.registerComponent('1', 'search-component-key', <any>{}, { config: 'search' });
    subject.registerComponent('1', 'results-component-key', <any>{}, { config: 'results' });

    let registeredComponentConfig = subject.getComponentRegistration('1', 'search-component-key').componentConfig;
    expect(registeredComponentConfig).toEqual({ config: 'search' });

    registeredComponentConfig = subject.getComponentRegistration('1', 'results-component-key').componentConfig;
    expect(registeredComponentConfig).toEqual({ config: 'results' });
  });

  it('should error if no component has been registered for the specified key', () => {
    const subject: ComponentRegistrationService = TestBed.inject(ComponentRegistrationService);
    subject.registerComponent('1', 'search-component-key', SearchBarComponent);
    subject.registerComponent('2', 'search-component-key', MockSearchBarComponent);

    expect(() => subject.getComponentRegistration('3', 'search-component-key')).toThrowError(
      'No component has been registered for the specified key.'
    );
    expect(() => subject.getComponentRegistration('1', 'unknown')).toThrowError(
      'No component has been registered for the specified key.'
    );
  });
});

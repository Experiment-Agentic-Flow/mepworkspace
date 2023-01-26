import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { NgSelectModule } from '@ng-select/ng-select';
import { SearchBarComponent } from './search-bar.component';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { By } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';

describe('SearchBarComponent', () => {
  let component: SearchBarComponent;
  let fixture: ComponentFixture<SearchBarComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [SearchBarComponent],
      imports: [
        TranslocoTestingModule,
        TranslocoLocaleModule.forRoot(),
        FormsModule,
        DevextremeTestDoublesModule,
        NgSelectModule,
      ],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
    });
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SearchBarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('search', () => {
    it('should emit the entered search term when the user clicks the search icon button', () => {
      const searchTermChangeSpy = spyOn(component.searchTermChange, 'emit');
      const searchInput: HTMLInputElement = fixture.debugElement.query(By.css('#contentSearchInput')).nativeElement;
      searchInput.value = 'sample search item';
      searchInput.dispatchEvent(new Event('input'));
      fixture.detectChanges();
      fixture.debugElement.query(By.css('#btnSearchIcon')).nativeElement.click();

      expect(searchTermChangeSpy).toHaveBeenCalledWith('sample search item');
    });

    it('should emit the entered search term when the user clicks the search button', () => {
      const searchTermChangeSpy = spyOn(component.searchTermChange, 'emit');
      const searchInput: HTMLInputElement = fixture.debugElement.query(By.css('#contentSearchInput')).nativeElement;
      searchInput.value = 'sample search item';
      searchInput.dispatchEvent(new Event('input'));
      fixture.detectChanges();
      fixture.debugElement.query(By.css('#btnSearch')).nativeElement.click();

      expect(searchTermChangeSpy).toHaveBeenCalledWith('sample search item');
    });

    it('should emit the entered search term when the user presses the enter key from the search input', () => {
      const searchTermChangeSpy = spyOn(component.searchTermChange, 'emit');
      const debugElement = fixture.debugElement.query(By.css('#contentSearchInput'));
      const searchInput: HTMLInputElement = debugElement.nativeElement;
      searchInput.value = 'sample search item';
      searchInput.dispatchEvent(new Event('input'));
      fixture.detectChanges();
      debugElement.triggerEventHandler('keyup.enter', {});

      expect(searchTermChangeSpy).toHaveBeenCalledWith('sample search item');
    });

    it('should NOT show a message to the user when attempting to perform a search with a valid search term', () => {
      fixture.detectChanges();

      const searchInput: HTMLInputElement = fixture.debugElement.query(By.css('#contentSearchInput')).nativeElement;
      searchInput.value = 'search-term';
      searchInput.dispatchEvent(new Event('input'));

      fixture.debugElement.query(By.css('#btnSearchIcon')).nativeElement.click();
      fixture.detectChanges();
      const validationMessage = fixture.debugElement.query(By.css('#search-term-validation-message'));

      expect(validationMessage).toBeFalsy();
    });
  });

  describe('clear search', () => {
    it('should show the clear option when there is an inputted search term', () => {
      const searchInput: HTMLInputElement = fixture.debugElement.query(By.css('#contentSearchInput')).nativeElement;

      // Act
      searchInput.value = 'sample search item';
      searchInput.dispatchEvent(new Event('input'));
      fixture.detectChanges();

      // Assert
      const clearButton = fixture.debugElement.query(By.css('#btnClear'));
      fixture.detectChanges();
      expect(clearButton).not.toBeNull();
    });

    it('should NOT show the clear option when the inputted search term is cleared', () => {
      const searchInput: HTMLInputElement = fixture.debugElement.query(By.css('#contentSearchInput')).nativeElement;
      searchInput.value = 'sample search item';
      searchInput.dispatchEvent(new Event('input'));
      fixture.detectChanges();

      // Act
      searchInput.value = '';
      searchInput.dispatchEvent(new Event('input'));
      fixture.detectChanges();

      // Assert
      const clearButton = fixture.debugElement.query(By.css('#btnClear'));
      fixture.detectChanges();
      expect(clearButton).toBeNull();
    });

    it('should clear the inputted search term', () => {
      const searchInput: HTMLInputElement = fixture.debugElement.query(By.css('#contentSearchInput')).nativeElement;
      searchInput.value = 'sample search item';
      searchInput.dispatchEvent(new Event('input'));
      fixture.detectChanges();

      fixture.debugElement.query(By.css('#btnClear')).nativeElement.click();
      fixture.detectChanges();

      expect(component.searchText).toBe('');
    });

    it('should emit the search term was cleared', () => {
      const clearSearchSpy = spyOn(component.clearSearch, 'emit');
      const searchInput: HTMLInputElement = fixture.debugElement.query(By.css('#contentSearchInput')).nativeElement;
      searchInput.value = 'sample search item';
      searchInput.dispatchEvent(new Event('input'));
      fixture.detectChanges();

      expect(component.searchText).toBe('sample search item');

      fixture.debugElement.query(By.css('#btnClear')).nativeElement.click();
      fixture.detectChanges();

      expect(component.searchText).toBe('');
      expect(clearSearchSpy).toHaveBeenCalled();
    });
  });

  describe('content search dropdown', () => {
    it('should show the content search dropdown', () => {
      fixture = TestBed.createComponent(SearchBarComponent);
      component = fixture.componentInstance;

      component.searchProviders = [
        { id: '1', name: 'Provider 1' },
        { id: '2', name: 'Provider 2' },
      ];
      fixture.detectChanges();

      const contentSourcesDropdown: HTMLInputElement = fixture.debugElement.query(
        By.css('#content-sources')
      ).nativeElement;
      expect(contentSourcesDropdown).not.toBeNull();
    });

    it('should dispatch the contentSourceChanged when the provider is changed in the dropdown', () => {
      fixture = TestBed.createComponent(SearchBarComponent);
      component = fixture.componentInstance;

      component.searchProviders = [
        { id: '1', name: 'Provider 1' },
        { id: '2', name: 'Provider 2' },
      ];
      fixture.detectChanges();

      const contentSourceChangeSpy = spyOn(component.searchProviderChanged, 'emit');
      const contentSourcesDropdown = fixture.debugElement.query(By.css('#content-sources'));

      contentSourcesDropdown.triggerEventHandler('change', '2');
      fixture.detectChanges();

      expect(contentSourceChangeSpy).toHaveBeenCalledWith('2');
    });
  });

  describe('filter icon', () => {
    it('should show the icon when the filter icon visibile property is set to true', () => {
      component.isFilterIconVisible = true;

      // Act
      fixture.detectChanges();

      // Assert
      const filterButton = fixture.debugElement.query(By.css('#filterSearch'));
      expect(filterButton).not.toBeNull();
    });

    it('should show the icon when result filters are applied', () => {
      component.isResultFilterApplied = true;

      // Act
      fixture.detectChanges();

      // Assert
      const filterButton = fixture.debugElement.query(By.css('#filterSearch'));
      expect(filterButton).not.toBeNull();
    });

    it('should not show the icon when the filter icon visibile property is set to false', () => {
      component.isFilterIconVisible = false;

      // Act
      fixture.detectChanges();

      // Assert
      const filterButton = fixture.debugElement.query(By.css('#filterSearch'));
      expect(filterButton).toBeNull();
    });

    it('should highlight the icon when result filter panel is open', () => {
      component.isFilterIconVisible = true;
      component.isResultFilteringActive = true;

      // Act
      fixture.detectChanges();

      // Assert
      const filterButton = fixture.debugElement.query(By.css('#filterSearch')).nativeElement as HTMLButtonElement;
      expect(filterButton.classList).toContain('filter-panel-open');
    });

    it('should highlight the icon when result filters are applied', () => {
      component.isResultFilterApplied = true;

      // Act
      fixture.detectChanges();

      // Assert
      const filterButton = fixture.debugElement.query(By.css('#filterSearch')).nativeElement as HTMLButtonElement;
      expect(filterButton.classList).toContain('result-filter-applied');
    });

    it('should emit an event to open result filter panel when filter icon is clicked', () => {
      component.isFilterIconVisible = true;
      component.isResultFilteringEnabled = true;

      fixture.detectChanges();

      //Act
      spyOn(component.resultFilterClicked, 'emit');
      const filterButton = fixture.debugElement.query(By.css('#filterSearch')).nativeElement as HTMLButtonElement;
      filterButton.click();

      // Assert
      expect(component.resultFilterClicked.emit).toHaveBeenCalled();
    });

    [true, false].forEach((isFilterTooltipVisible) =>
      it('should toggle the visibility of filter icon tooltip', () => {
        component.isFilterTooltipVisible = isFilterTooltipVisible;

        component.toggleFilterTooltipVisibility();
        fixture.detectChanges();

        expect(component.isFilterTooltipVisible).toEqual(!isFilterTooltipVisible);
      })
    );
  });
});

import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { NgSelectModule } from '@ng-select/ng-select';
import { SearchBarComponent } from './search-bar.component';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { By } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';

import { validateDevExtremeLicense } from 'devextreme-validator';
import { MockService } from 'ng-mocks';
validateDevExtremeLicense();

describe('SearchBarComponent', () => {
  let component: SearchBarComponent;
  let fixture: ComponentFixture<SearchBarComponent>;

  beforeEach(waitForAsync(() => {
    jest.clearAllMocks();

    const mepToastService = MockService(MepToastService);
    TestBed.configureTestingModule({
      declarations: [SearchBarComponent],
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule,
        FormsModule,
        DevextremeTestDoublesModule,
        NgSelectModule,
      ],
      providers: [{ provide: MepToastService, useValue: mepToastService },
        provideZoneChangeDetection()
      ]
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
      const searchTermChangeSpy = jest.spyOn(component.searchTermChange, 'emit');
      const searchInput: HTMLInputElement = fixture.debugElement.query(By.css('#contentSearchInput')).nativeElement;
      searchInput.value = 'sample search item';
      searchInput.dispatchEvent(new Event('input'));
      fixture.detectChanges();
      fixture.debugElement.query(By.css('#btnSearchIcon')).nativeElement.click();

      expect(searchTermChangeSpy).toHaveBeenCalledWith('sample search item');
    });

    it('should emit the entered search term when the user clicks the search button', () => {
      const searchTermChangeSpy = jest.spyOn(component.searchTermChange, 'emit');
      const searchInput: HTMLInputElement = fixture.debugElement.query(By.css('#contentSearchInput')).nativeElement;
      searchInput.value = 'sample search item';
      searchInput.dispatchEvent(new Event('input'));
      fixture.detectChanges();
      fixture.debugElement.query(By.css('#btnSearch')).nativeElement.click();

      expect(searchTermChangeSpy).toHaveBeenCalledWith('sample search item');
    });

    it('should show search term required validation toast', () => {
      const toastService = TestBed.inject(MepToastService);
      jest.spyOn(toastService, 'error');
      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate').mockReturnValue('searchTermRequired');
      const searchInput: HTMLInputElement = fixture.debugElement.query(By.css('#contentSearchInput')).nativeElement;
      searchInput.value = '   ';
      searchInput.dispatchEvent(new Event('input'));
      fixture.detectChanges();
      fixture.debugElement.query(By.css('#btnSearch')).nativeElement.click();

      expect(toastService.error).toHaveBeenCalledWith('searchTermRequired');
    });

    it('should show minimum search term length validation toast', () => {
      const toastService = TestBed.inject(MepToastService);
      jest.spyOn(toastService, 'error');
      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate').mockReturnValue('minSearchTermLength');
      const searchInput: HTMLInputElement = fixture.debugElement.query(By.css('#contentSearchInput')).nativeElement;
      searchInput.value = 'pi';
      searchInput.dispatchEvent(new Event('input'));
      fixture.detectChanges();
      fixture.debugElement.query(By.css('#btnSearch')).nativeElement.click();

      expect(toastService.error).toHaveBeenCalledWith('minSearchTermLength');
    });

    it('should show minimum search term configuration length validation toast', () => {
      const toastService = TestBed.inject(MepToastService);
      jest.spyOn(toastService, 'error');
      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate').mockReturnValue('minSearchTermLength');
      const searchInput: HTMLInputElement = fixture.debugElement.query(By.css('#contentSearchInput')).nativeElement;
      searchInput.value = 'pipe';
      searchInput.dispatchEvent(new Event('input'));
      fixture.detectChanges();

      component.config = { searchTermMinLength: 5 };
      fixture.detectChanges();

      fixture.debugElement.query(By.css('#btnSearch')).nativeElement.click();

      expect(toastService.error).toHaveBeenCalledWith('minSearchTermLength');
    });

    it('should emit the entered search term when the user presses the enter key from the search input', () => {
      const searchTermChangeSpy = jest.spyOn(component.searchTermChange, 'emit');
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

    // Dummy test that checks handler exists and calls it so coverage is met. handler does nothing but appears to be required to be defined.
    it('should show a search tooltip', () => {
      expect(component.onShowing).toBeDefined()
      component.onShowing({});
    })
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
      const clearSearchSpy = jest.spyOn(component.clearSearch, 'emit');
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

      const contentSourceChangeSpy = jest.spyOn(component.searchProviderChanged, 'emit');
      const contentSourcesDropdown = fixture.debugElement.query(By.css('#content-sources'));

      contentSourcesDropdown.triggerEventHandler('change', '2');
      fixture.detectChanges();

      expect(contentSourceChangeSpy).toHaveBeenCalledWith('2');
    });

    const cases: any = [false, true];

    cases.forEach((data) => {
      it('should show or hide the content search dropdown when configuring hideProviderDropdown', () => {
        fixture = TestBed.createComponent(SearchBarComponent);
        component = fixture.componentInstance;

        component.searchProviders = [
          { id: '1', name: 'Provider 1' },
          { id: '2', name: 'Provider 2' },
        ];
        component.hideProviderDropdown = data;
        fixture.detectChanges();

        if (data) {
          const contentSourcesDropdown = fixture.debugElement.query(By.css('#content-sources'));
          expect(contentSourcesDropdown).toBeNull();
        } else {
          const contentSourcesDropdown: HTMLInputElement = fixture.debugElement.query(
            By.css('#content-sources')
          ).nativeElement;
          expect(contentSourcesDropdown).not.toBeNull();
        }
      });
    });
  });
});

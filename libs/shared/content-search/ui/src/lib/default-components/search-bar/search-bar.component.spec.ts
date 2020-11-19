import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { NgSelectModule } from '@ng-select/ng-select';
import { SearchBarComponent } from './search-bar.component';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { By } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { MockDirective } from 'ng-mocks';
import { NgbTooltip } from '@ng-bootstrap/ng-bootstrap';

describe('SearchBarComponent', () => {
  let component: SearchBarComponent;
  let fixture: ComponentFixture<SearchBarComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [SearchBarComponent,
      MockDirective(NgbTooltip)
      ],

      imports: [
        TranslocoTestingModule,
        TranslocoLocaleModule.init(),
        FormsModule,
        DevextremeTestDoublesModule,
        NgSelectModule
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }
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

    it('should NOT emit an empty or whitespace only search term when the user clicks the search button', () => {
      const searchTermChangeSpy = spyOn(component.searchTermChange, 'emit');
      fixture.debugElement.query(By.css('#btnSearch')).nativeElement.click()

      const searchInput: HTMLInputElement = fixture.debugElement.query(By.css('#contentSearchInput')).nativeElement;
      searchInput.value = '   ';
      searchInput.dispatchEvent(new Event('input'));

      fixture.debugElement.query(By.css('#btnSearch')).nativeElement.click()
      fixture.detectChanges();

      expect(searchTermChangeSpy).not.toHaveBeenCalled();
    });

    it('should NOT emit an empty or whitespace only search term when the user presses the enter key from the search input', () => {
      const searchTermChangeSpy = spyOn(component.searchTermChange, 'emit');

      fixture.debugElement.query(By.css('#btnSearch')).nativeElement.click()

      const searchInput: HTMLInputElement = fixture.debugElement.query(By.css('#contentSearchInput')).nativeElement;
      searchInput.value = '   ';
      searchInput.dispatchEvent(new Event('input'));

      fixture.debugElement.query(By.css('#btnSearch')).nativeElement.click()
      fixture.detectChanges();

      expect(searchTermChangeSpy).not.toHaveBeenCalled();
    });

    it('should show a validation message to the user when attempting to perform a search with an empty including whitespace search term', () => {
      fixture.detectChanges();

      const searchInput: HTMLInputElement = fixture.debugElement.query(By.css('#contentSearchInput')).nativeElement;
      searchInput.value = ' ';
      searchInput.dispatchEvent(new Event('input'));

      fixture.debugElement.query(By.css('#btnSearch')).nativeElement.click()
      fixture.detectChanges();
      const validationMessage = fixture.debugElement.query(By.css('#search-term-validation-message'));

      expect(validationMessage).toBeTruthy();
    });

    it('should NOT show a message to the user when attempting to perform a search with a valid search term', () => {
      fixture.detectChanges();

      const searchInput: HTMLInputElement = fixture.debugElement.query(By.css('#contentSearchInput')).nativeElement;
      searchInput.value = 'search-term';
      searchInput.dispatchEvent(new Event('input'));

      fixture.debugElement.query(By.css('#btnSearch')).nativeElement.click()
      fixture.detectChanges();
      const validationMessage = fixture.debugElement.query(By.css('#search-term-validation-message'));

      expect(validationMessage).toBeFalsy();
    });

    it('should display a tooltip for the search icon', () => {
      const transloco = TestBed.inject(TranslocoService);
      transloco.translate =() => 'search' as any;

      const testfixture = TestBed.createComponent(SearchBarComponent);
      testfixture.detectChanges();
      const tooltip = testfixture.debugElement.query(By.directive(NgbTooltip)).injector.get(NgbTooltip);

      expect(tooltip.placement).toEqual('top');
      expect(tooltip.ngbTooltip).toEqual('search');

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
    it('should display a tooltip for the clear icon', () => {
      const transloco = TestBed.inject(TranslocoService);
      transloco.translate =() => 'clear' as any;

      const testfixture = TestBed.createComponent(SearchBarComponent);
      testfixture.detectChanges();
      const tooltip = testfixture.debugElement.query(By.directive(NgbTooltip)).injector.get(NgbTooltip);

      expect(tooltip.placement).toEqual('top');
      expect(tooltip.ngbTooltip).toEqual('clear')
    });
  });

  describe('content search dropdown', () =>{
    it('should not show the content search dropdown if single provider in the list', () => {

      fixture = TestBed.createComponent(SearchBarComponent);
      component = fixture.componentInstance;
      component.contentProviders = [{ id:'1', name:'Provider 1' }];
      fixture.detectChanges();

      const contentSourcesDropdown: HTMLInputElement = fixture.debugElement.query(By.css('#content-sources'))?.nativeElement;
      expect(contentSourcesDropdown).toBeUndefined();
    });


    it('should show the content search dropdown if the multiple content providers exist', () => {
      fixture = TestBed.createComponent(SearchBarComponent);
      component = fixture.componentInstance;

      component.contentProviders = [{ id:'1', name:'Provider 1' }, { id:'2', name:'Provider 2' }];
      fixture.detectChanges();

      const contentSourcesDropdown: HTMLInputElement = fixture.debugElement.query(By.css('#content-sources')).nativeElement;
      expect(contentSourcesDropdown).not.toBeNull();
    });

    it('should dispatch the contentSourceChanged when the content provider is changed in the dropdown', () => {

      fixture = TestBed.createComponent(SearchBarComponent);
      component = fixture.componentInstance;

      component.contentProviders = [{ id:'1', name:'Provider 1' }, { id:'2', name:'Provider 2' }];
      fixture.detectChanges();

      const contentSourceChangeSpy = spyOn(component.contentSourceChanged, 'emit');
      const contentSourcesDropdown = fixture.debugElement.query(By.css('#content-sources'));

      contentSourcesDropdown.triggerEventHandler('change', '2');
      fixture.detectChanges();

      expect(contentSourceChangeSpy).toHaveBeenCalledWith('2');
    });
  });
});

import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { SearchBarComponent } from './search-bar.component';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { By } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';

describe('SearchBarComponent', () => {
  let component: SearchBarComponent;
  let fixture: ComponentFixture<SearchBarComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [SearchBarComponent],
      imports: [
        TranslocoTestingModule,
        TranslocoLocaleModule.init(),
        FormsModule,
        DevextremeTestDoublesModule
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }
      ]
    })
      .compileComponents();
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

    it('should not emit an empty search term', () => {
      const searchTermChangeSpy = spyOn(component.searchTermChange, 'emit');
      fixture.detectChanges();
  
      fixture.debugElement.query(By.css('#btnSearch')).nativeElement.click()
      fixture.detectChanges();
      
      expect(searchTermChangeSpy).not.toHaveBeenCalled();
    });

    it('should show a message to the user when attempting to perform a search with an empty search term', () => {
      fixture.detectChanges();
  
      fixture.debugElement.query(By.css('#btnSearch')).nativeElement.click()
      fixture.detectChanges();
      const validationMessage = fixture.debugElement.query(By.css('#search-term-validation-message'));

      expect(validationMessage).toBeTruthy();
    });
  });

  describe('clear search', () => {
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
});

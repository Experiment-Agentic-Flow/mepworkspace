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

  it('should emit the entered search term when the user clicks the search button', () => {
    const searchTermChangeSpy = spyOn(component.searchTermChange, 'emit');
    const searchInput: HTMLInputElement = fixture.debugElement.query(By.css('#contentSearchInput')).nativeElement;
    
    component.searchText='sample search item';
    fixture.detectChanges();

    fixture.debugElement.query(By.css('#btnSearch')).triggerEventHandler('onClick', null);     
    fixture.detectChanges();
    
    expect(searchTermChangeSpy).toHaveBeenCalledWith('sample search item');
  });

  it('should not emit the empty search strings', () => {
    const searchTermChangeSpy = spyOn(component.searchTermChange, 'emit');
    const searchInput: HTMLInputElement = fixture.debugElement.query(By.css('#contentSearchInput')).nativeElement;
    
    component.searchText='';
    fixture.detectChanges();

    fixture.debugElement.query(By.css('#btnSearch')).triggerEventHandler('onClick', null);     
    fixture.detectChanges();
    
    component.onSearch();

    expect(searchTermChangeSpy).not.toHaveBeenCalled();
  });

  it('should emit the entered search term when the user presses the enter key from the search input', () => {
    const searchTermChangeSpy = spyOn(component.searchTermChange, 'emit');
    const debugElement = fixture.debugElement.query(By.css('#contentSearchInput'));
    const searchInput: HTMLInputElement = debugElement.nativeElement;
    component.searchText='sample search item';
    fixture.detectChanges();
    fixture.debugElement.query(By.css('form')).triggerEventHandler('submit', null);     
    fixture.detectChanges();
    
    expect(searchTermChangeSpy).toHaveBeenCalledWith('sample search item');
  });

  it('should emit the clear search term when the user clicks the clear button', () => {
    const clearSearchSpy = spyOn(component.clearSearch, 'emit');
    const searchInput: HTMLInputElement = fixture.debugElement.query(By.css('#contentSearchInput')).nativeElement;
    component.searchText='sample search item';
    fixture.detectChanges();

    expect(component.searchText).toBe('sample search item');

    fixture.debugElement.query(By.css('#btnClear')).triggerEventHandler('onClick', null);     
    fixture.detectChanges();

    expect(component.searchText).toBe('');
    expect(clearSearchSpy).toHaveBeenCalled();
  });
});

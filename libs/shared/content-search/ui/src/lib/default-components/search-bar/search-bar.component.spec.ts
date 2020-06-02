import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SearchBarComponent } from './search-bar.component';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { By } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';

describe('SearchBarComponent', () => {
  let component: SearchBarComponent;
  let fixture: ComponentFixture<SearchBarComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [SearchBarComponent],
      imports: [
        FormsModule,
        TranslocoTestingModule,
        TranslocoLocaleModule.init()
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
    let searchTermChangeSpy = spyOn(component.searchTermChange, 'emit');

    const searchInput: HTMLInputElement = fixture.debugElement.query(By.css('#contentSearchInput')).nativeElement;
    searchInput.value = 'sample search item';
    searchInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    fixture.debugElement.query(By.css('#btnSearch')).nativeElement.click();
    fixture.detectChanges();
    expect(searchTermChangeSpy).toHaveBeenCalledWith('sample search item');
  });

  it('should emit the entered search term when the user presses the enter key from the search input', () => {
    let searchTermChangeSpy = spyOn(component.searchTermChange, 'emit');

    const searchInput: HTMLInputElement = fixture.debugElement.query(By.css('#contentSearchInput')).nativeElement;
    searchInput.value = 'sample search item';
    searchInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    const input = fixture.debugElement.query(By.css('#contentSearchInput'));
    input.triggerEventHandler('keyup.enter', {});
    fixture.detectChanges();
    expect(searchTermChangeSpy).toHaveBeenCalledWith('sample search item');
  })
});

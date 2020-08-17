import { Directive, Input } from '@angular/core';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { FormsModule } from '@angular/forms';
import { SearchFilterComponent } from './search-filter.component';

describe('SearchFilterComponent', () => {
  let component: SearchFilterComponent;
  let fixture: ComponentFixture<SearchFilterComponent>;

  @Directive({
    // tslint:disable-next-line:directive-selector
    selector: 'mep-category-selector'
  })
  class CategorySelectorComponentStubDirective {
    @Input() heading: string
  }

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [SearchFilterComponent, CategorySelectorComponentStubDirective],
      imports: [
        TranslocoTestingModule,
        TranslocoLocaleModule.init(),
        FormsModule
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }
      ]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SearchFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { FilterPanelComponent } from './filter-panel.component';

describe('FilterPanelComponent', () => {
  let component: FilterPanelComponent;
  let fixture: ComponentFixture<FilterPanelComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        FilterPanelComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(FilterPanelComponent);
    component = fixture.componentInstance;

    fixture.componentRef.setInput('config', {
      sections: [
        {
          id: 'status',
          title: 'Status',
          options: [{ value: 'active', label: 'Active', count: 1 }],
          selectedValues: [],
        },
      ],
      showActiveFiltersBar: true,
      showMainSearch: true,
    });

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('emits search term changes', () => {
    const emitSpy = jest.spyOn(component.searchTermChange, 'emit');
    component.onSearchTermChanged('status');
    expect(emitSpy).toHaveBeenCalledWith('status');
  });
});

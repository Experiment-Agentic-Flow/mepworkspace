import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SelectorFilterComponent } from './selector-filter.component';

describe('SelectorFilterComponent', () => {
  let component: SelectorFilterComponent<string>;
  let fixture: ComponentFixture<SelectorFilterComponent<string>>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SelectorFilterComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(SelectorFilterComponent<string>);
    component = fixture.componentInstance;
    component.filterId = "xyz",
    component.filterOptions = {options: []};
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

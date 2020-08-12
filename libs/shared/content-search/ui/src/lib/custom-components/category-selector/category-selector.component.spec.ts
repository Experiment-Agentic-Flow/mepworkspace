import { ComponentFixture, TestBed, async } from "@angular/core/testing";
import { CategorySelectorComponent } from "./category-selector.component";

describe('CategorySelectorComponent', () => {
  let component: CategorySelectorComponent;
  let fixture: ComponentFixture<CategorySelectorComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [CategorySelectorComponent],
      imports: [
      ],
      providers: [
      ]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CategorySelectorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should toggle dropdown child visibility', () => {
    component.showChildren = true;

    component.toggleDropdown();
    expect(component.showChildren).toBeFalsy();

    component.toggleDropdown();
    expect(component.showChildren).toBeTruthy();
  });
});

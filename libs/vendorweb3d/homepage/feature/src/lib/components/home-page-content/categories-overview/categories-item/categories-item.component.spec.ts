import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CategoriesItemComponent } from './categories-item.component';
import { By } from '@angular/platform-browser';
import { RouterModule } from '@angular/router';

const categoryMock = {
  name: 'Accessories',
  image: '/assets/images/categories-list/Accessories.png',
};

describe('CategoriesItemComponent', () => {
  let component: CategoriesItemComponent;
  let fixture: ComponentFixture<CategoriesItemComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CategoriesItemComponent],
      imports: [RouterModule.forRoot([])],
    }).compileComponents();

    fixture = TestBed.createComponent(CategoriesItemComponent);
    component = fixture.componentInstance;
    component.category = categoryMock;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set category input property', () => {
    expect(component.category).toBe(categoryMock);
  });

  it('should render image with correct src attribute', () => {
    const imgElement = fixture.debugElement.query(By.css('img')).nativeElement;
    expect(imgElement.src).toContain(categoryMock.image);
  });

  it('should render category name', () => {
    const pElement = fixture.debugElement.query(By.css('p')).nativeElement;
    expect(pElement.textContent).toBe(categoryMock.name);
  });
});

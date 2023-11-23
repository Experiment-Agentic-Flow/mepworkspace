import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CategoryScopeComponent } from './category-scope.component';
import { DxSelectBoxModule, DxTemplateModule } from 'devextreme-angular';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

describe('CategoryScopeComponent', () => {
  let component: CategoryScopeComponent;
  let fixture: ComponentFixture<CategoryScopeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CategoryScopeComponent,],
      imports: [DxSelectBoxModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],

    }).compileComponents();

    fixture = TestBed.createComponent(CategoryScopeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit category changes', () => {
    const spy = jest.spyOn(component.categoryChanged, 'emit');

    const event = { value: 'test' };

    component.onCategoryChanged(event);

    expect(spy).toHaveBeenCalledWith(event);
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ItemTypeCellTemplateComponent } from './item-type-cell-template.component';

describe('ItemTypeCellTemplateComponent', () => {
  let component: ItemTypeCellTemplateComponent;
  let fixture: ComponentFixture<ItemTypeCellTemplateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ItemTypeCellTemplateComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ItemTypeCellTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

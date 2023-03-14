import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AlternateListGridComponent } from './alternate-list-grid.component';

describe('AlternateListGridComponent', () => {
  let component: AlternateListGridComponent;
  let fixture: ComponentFixture<AlternateListGridComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AlternateListGridComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AlternateListGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit true when click on add Items button', () => {
    fixture = TestBed.createComponent(AlternateListGridComponent);
    component = fixture.componentInstance;
    const emitSpy = spyOn(component.showAddItemView, 'emit');
    component.onAddItemClick();

    expect(emitSpy).toHaveBeenCalled();
  });
});

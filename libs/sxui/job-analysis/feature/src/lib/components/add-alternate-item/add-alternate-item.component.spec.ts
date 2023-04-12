import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddAlternateItemComponent } from './add-alternate-item.component';

describe('AddAlternateItemComponent', () => {
  let component: AddAlternateItemComponent;
  let fixture: ComponentFixture<AddAlternateItemComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AddAlternateItemComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddAlternateItemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CreateCustomItemExtendedDetailComponent } from './create-custom-item-extended-detail.component';

describe('CreateCustomItemExtendedDetailComponent', () => {
  let component: CreateCustomItemExtendedDetailComponent;
  let fixture: ComponentFixture<CreateCustomItemExtendedDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CreateCustomItemExtendedDetailComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(CreateCustomItemExtendedDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

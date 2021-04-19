import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DirectCostsFormComponent } from './direct-costs-form.component';

describe('DirectCostsFormComponent', () => {
  let component: DirectCostsFormComponent;
  let fixture: ComponentFixture<DirectCostsFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DirectCostsFormComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DirectCostsFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

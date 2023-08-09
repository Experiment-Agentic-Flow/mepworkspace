import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AutoFittingsComponent } from './auto-fittings.component';

describe('AutoFittingsComponent', () => {
  let component: AutoFittingsComponent;
  let fixture: ComponentFixture<AutoFittingsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AutoFittingsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(AutoFittingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

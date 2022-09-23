import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InternalProjectIdComponent } from './internal-project-id.component';

describe('InternalProjectIdComponent', () => {
  let component: InternalProjectIdComponent;
  let fixture: ComponentFixture<InternalProjectIdComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [InternalProjectIdComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(InternalProjectIdComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

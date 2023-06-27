import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CableLengthComponent } from './cable-length.component';

describe('CableLengthComponent', () => {
  let component: CableLengthComponent;
  let fixture: ComponentFixture<CableLengthComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CableLengthComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(CableLengthComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

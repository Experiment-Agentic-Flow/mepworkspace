import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CableSeparateCpcComponent } from './cable-separate-cpc.component';

describe('CableSeparateCpcComponent', () => {
  let component: CableSeparateCpcComponent;
  let fixture: ComponentFixture<CableSeparateCpcComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [CableSeparateCpcComponent]
    });
    fixture = TestBed.createComponent(CableSeparateCpcComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

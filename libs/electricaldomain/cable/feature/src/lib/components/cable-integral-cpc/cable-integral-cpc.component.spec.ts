import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CableIntegralCpcComponent } from './cable-integral-cpc.component';

describe('CableIntegralCpcComponent', () => {
  let component: CableIntegralCpcComponent;
  let fixture: ComponentFixture<CableIntegralCpcComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [CableIntegralCpcComponent]
    });
    fixture = TestBed.createComponent(CableIntegralCpcComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

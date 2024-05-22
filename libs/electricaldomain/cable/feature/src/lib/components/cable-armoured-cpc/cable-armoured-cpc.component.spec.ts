import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CableArmouredCpcComponent } from './cable-armoured-cpc.component';

describe('CableArmouredCpcComponent', () => {
  let component: CableArmouredCpcComponent;
  let fixture: ComponentFixture<CableArmouredCpcComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [CableArmouredCpcComponent]
    });
    fixture = TestBed.createComponent(CableArmouredCpcComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

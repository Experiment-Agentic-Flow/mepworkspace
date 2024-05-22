import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CableSheathedCpcComponent } from './cable-sheathed-cpc.component';

describe('CableSheathedCpcComponent', () => {
  let component: CableSheathedCpcComponent;
  let fixture: ComponentFixture<CableSheathedCpcComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [CableSheathedCpcComponent]
    });
    fixture = TestBed.createComponent(CableSheathedCpcComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

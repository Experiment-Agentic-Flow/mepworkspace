import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CableMetallicTrunkingCpcComponent } from './cable-metallic-trunking-cpc.component';

describe('CableMetallicTrunkingCpcComponent', () => {
  let component: CableMetallicTrunkingCpcComponent;
  let fixture: ComponentFixture<CableMetallicTrunkingCpcComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [CableMetallicTrunkingCpcComponent]
    });
    fixture = TestBed.createComponent(CableMetallicTrunkingCpcComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CableMetallicConduitCpcComponent } from './cable-metallic-conduit-cpc.component';

describe('CableMetallicConduitCpcComponent', () => {
  let component: CableMetallicConduitCpcComponent;
  let fixture: ComponentFixture<CableMetallicConduitCpcComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [CableMetallicConduitCpcComponent]
    });
    fixture = TestBed.createComponent(CableMetallicConduitCpcComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

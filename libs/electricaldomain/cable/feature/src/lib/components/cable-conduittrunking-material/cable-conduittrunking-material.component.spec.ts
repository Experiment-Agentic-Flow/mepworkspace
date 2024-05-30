import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CableConduittrunkingMaterialComponent } from './cable-conduittrunking-material.component';

describe('CableConduittrunkingMaterialComponent', () => {
  let component: CableConduittrunkingMaterialComponent;
  let fixture: ComponentFixture<CableConduittrunkingMaterialComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CableConduittrunkingMaterialComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CableConduittrunkingMaterialComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

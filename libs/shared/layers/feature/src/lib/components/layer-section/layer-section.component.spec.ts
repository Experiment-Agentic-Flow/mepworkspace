import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LayerSectionComponent } from './layer-section.component';

describe('LayerSectionComponent', () => {
  let component: LayerSectionComponent;
  let fixture: ComponentFixture<LayerSectionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LayerSectionComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LayerSectionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

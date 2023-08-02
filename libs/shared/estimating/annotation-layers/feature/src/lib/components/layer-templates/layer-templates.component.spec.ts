import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LayerTemplatesComponent } from './layer-templates.component';

describe('LayerTemplatesComponent', () => {
  let component: LayerTemplatesComponent;
  let fixture: ComponentFixture<LayerTemplatesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LayerTemplatesComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LayerTemplatesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

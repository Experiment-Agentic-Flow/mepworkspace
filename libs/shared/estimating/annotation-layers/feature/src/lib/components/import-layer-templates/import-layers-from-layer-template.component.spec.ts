import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ImportLayersFromLayerTemplateComponent } from './import-layers-from-layer-template.component';

describe('ImportLayersFromLayerTemplateComponent', () => {
  let component: ImportLayersFromLayerTemplateComponent;
  let fixture: ComponentFixture<ImportLayersFromLayerTemplateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ImportLayersFromLayerTemplateComponent],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(ImportLayersFromLayerTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    return component;
  }

  it('should create', () => {
    expect(createComponent()).toBeTruthy();
  });
});

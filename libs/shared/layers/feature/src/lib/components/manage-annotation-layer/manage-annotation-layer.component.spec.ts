import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ManageAnnotationLayerComponent } from './manage-annotation-layer.component';

describe('ManageAnnotationLayerComponent', () => {
  let component: ManageAnnotationLayerComponent;
  let fixture: ComponentFixture<ManageAnnotationLayerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ManageAnnotationLayerComponent],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ManageAnnotationLayerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

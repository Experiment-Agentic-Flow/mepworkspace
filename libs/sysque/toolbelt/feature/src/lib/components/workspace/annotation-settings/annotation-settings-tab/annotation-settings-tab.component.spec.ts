import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AnnotationSettingsTabComponent } from './annotation-settings-tab.component';

describe('AnnotationSettingsTabComponent', () => {
  let component: AnnotationSettingsTabComponent;
  let fixture: ComponentFixture<AnnotationSettingsTabComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AnnotationSettingsTabComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(AnnotationSettingsTabComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

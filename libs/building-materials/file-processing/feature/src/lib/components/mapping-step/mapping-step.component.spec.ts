import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MappingStepComponent } from './mapping-step.component';

describe('MappingStepComponent', () => {
  let component: MappingStepComponent;
  let fixture: ComponentFixture<MappingStepComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MappingStepComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(MappingStepComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

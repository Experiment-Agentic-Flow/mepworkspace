import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EmptyFileProcessingScreenComponent } from './empty-file-processing-screen.component';

describe('EmptyFileProcessingScreenComponent', () => {
  let component: EmptyFileProcessingScreenComponent;
  let fixture: ComponentFixture<EmptyFileProcessingScreenComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EmptyFileProcessingScreenComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(EmptyFileProcessingScreenComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

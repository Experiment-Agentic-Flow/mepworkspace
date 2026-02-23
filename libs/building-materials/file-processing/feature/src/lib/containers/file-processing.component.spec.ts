import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FileProcessingComponent } from './file-processing.component';

describe('FileProcessingComponent', () => {
  let component: FileProcessingComponent;
  let fixture: ComponentFixture<FileProcessingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FileProcessingComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(FileProcessingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

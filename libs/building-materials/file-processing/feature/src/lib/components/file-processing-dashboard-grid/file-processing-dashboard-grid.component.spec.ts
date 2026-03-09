import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FileProcessingDashboardGridComponent } from './file-processing-dashboard-grid.component';

describe('FileProcessingDashboardGridComponent', () => {
  let component: FileProcessingDashboardGridComponent;
  let fixture: ComponentFixture<FileProcessingDashboardGridComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FileProcessingDashboardGridComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(FileProcessingDashboardGridComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

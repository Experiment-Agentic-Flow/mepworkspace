import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UploadFileStatus } from '@hcworkspace/building-materials/file-processing/model';
import { UploadedFileInfoComponent } from './uploaded-file-info.component';

describe('UploadedFileInfoComponent', () => {
  let component: UploadedFileInfoComponent;
  let fixture: ComponentFixture<UploadedFileInfoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UploadedFileInfoComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(UploadedFileInfoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

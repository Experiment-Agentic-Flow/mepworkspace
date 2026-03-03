import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UploadedFileMetadataComponent } from './uploaded-file-metadata.component';

describe('UploadedFileMetadataComponent', () => {
  let component: UploadedFileMetadataComponent;
  let fixture: ComponentFixture<UploadedFileMetadataComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UploadedFileMetadataComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(UploadedFileMetadataComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

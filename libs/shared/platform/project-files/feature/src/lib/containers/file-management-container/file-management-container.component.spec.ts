import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FileManagementContainerComponent } from './file-management-container.component';

describe('FileManagementContainerComponent', () => {
  let component: FileManagementContainerComponent;
  let fixture: ComponentFixture<FileManagementContainerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [FileManagementContainerComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(FileManagementContainerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

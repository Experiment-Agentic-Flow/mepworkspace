import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FileReplacementPopupComponent } from './file-replacement-popup.component';

describe('FileReplacementPopupComponent', () => {
  let component: FileReplacementPopupComponent;
  let fixture: ComponentFixture<FileReplacementPopupComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FileReplacementPopupComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(FileReplacementPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

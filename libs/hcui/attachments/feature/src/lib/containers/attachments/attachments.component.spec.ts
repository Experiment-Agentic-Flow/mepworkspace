import { TestBed } from '@angular/core/testing';
import { AttachmentsComponent } from './attachments.component';

describe('AttachmentsComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [AttachmentsComponent],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(AttachmentsComponent);
    const component = fixture.componentInstance;

    fixture.detectChanges();
    expect(component).toBeTruthy();
  });
});

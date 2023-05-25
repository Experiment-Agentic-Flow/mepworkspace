import { TestBed } from '@angular/core/testing';
import { ConfirmationPopupService } from './confirmation-popup.service';

describe('ComponentCreatorService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ConfirmationPopupService],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(ConfirmationPopupService);
    expect(subject).toBeTruthy();
  });
});

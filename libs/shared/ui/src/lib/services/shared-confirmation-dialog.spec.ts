import { TestBed } from '@angular/core/testing';

import { SharedConfirmationDialog } from './shared-confirmation-dialog';

describe('SharedDeleteConfirmation', () => {
  let service: SharedConfirmationDialog;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SharedConfirmationDialog);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

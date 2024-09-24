import { TestBed } from '@angular/core/testing';

import { SavedOverlaysService } from './saved-overlays.service';

describe('SavedOverlaysService', () => {
  let savedOverlaysService;

  beforeEach(() => {  
    TestBed.configureTestingModule({
      providers: [ 
        SavedOverlaysService,
       ],
    });

    savedOverlaysService = TestBed.inject(SavedOverlaysService);
  });



  it('should create', () => {
    expect(savedOverlaysService).toBeTruthy();
  });

  it('closeOverlayClicked should emit up', () => {
    jest.spyOn(savedOverlaysService.notifyOverlayClosed$, 'next');

    savedOverlaysService.closeOverlayClicked();

    expect(savedOverlaysService.notifyOverlayClosed$.next).toHaveBeenCalled();
  });
});

import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';

import * as AutoRenameActions from './auto-rename.actions';
import { AutoRenameFacade } from './auto-rename.facade';
import { PatternSearchArea } from '@hcworkspace/shared/estimating/autocount/model';

describe('AutoRenameFacade', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [AutoRenameFacade, provideMockStore({})],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('autoRenameStarted', () => {
    it('should dispatch the auto rename started action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(AutoRenameFacade);
      subject.autoRenameStarted('url');

      expect(dispatchSpy).toHaveBeenCalledWith(AutoRenameActions.autoRenameStarted({ drawingImageUrl: 'url' }));
    });
  });

  describe('snapshotTaken', () => {
    it('should dispatch the auto rename snapshot taken action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(AutoRenameFacade);
      subject.snapshotTaken({} as PatternSearchArea);

      expect(dispatchSpy).toHaveBeenCalledWith(
        AutoRenameActions.snapshotTaken({ coordinates: {} as PatternSearchArea })
      );
    });
  });

  describe('snapshotCancelled', () => {
    it('should dispatch the auto rename snapshot cancelled action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(AutoRenameFacade);
      subject.snapshotCancelled();

      expect(dispatchSpy).toHaveBeenCalledWith(
        AutoRenameActions.snapshotCancelled()
      );
    });
  });
});

import { BrowserSingleSelectData } from './browser-singleselectdata';

describe(BrowserSingleSelectData.name, () => {
  let subject: BrowserSingleSelectData;

  beforeEach(() => {
    subject = new BrowserSingleSelectData();
  });

  describe('constructor', () => {
    it('should initialize with empty specifications when no dto is provided', () => {
      expect(subject.showBackButton).toEqual(false);
      expect(subject.showCancelButton).toEqual(true);
      expect(subject.showCloseButton).toEqual(false);
      expect(subject.noBrowseForWbsItems).toEqual(false);
      expect(subject.noSelect).toEqual(false);
      expect(subject.noSearchBar).toEqual(false);
      expect(subject.noCostLibrarySelect).toEqual(true);
    });
  });

  describe('setPickUnitMismatchStatus', () => {
    it('should clear on match', () => {
      subject.unitTypeName = 'Length';
      subject.setPickUnitMismatchStatus('ft', [{ code: 'ft', unitTypeDisplayName: 'Length' }], (key) => key);
      expect(subject.singleSelectStatusMessage).toBeFalsy();
    });

    it('should clear if unitTypeName not set', () => {
      subject.unitTypeName = '';
      subject.setPickUnitMismatchStatus('ft', [{ code: 'ft', unitTypeDisplayName: 'Length' }], (key) => key);
      expect(subject.singleSelectStatusMessage).toBeFalsy();
    });

    it('should set on mismatch', () => {
      subject.unitTypeName = 'Area';
      subject.setPickUnitMismatchStatus('ft', [{ code: 'ft', unitTypeDisplayName: 'Length' }], (key) => key);
      expect(subject.singleSelectStatusMessage).toBeTruthy();
    });
  });
});

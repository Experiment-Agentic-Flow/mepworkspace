import { ExportChangesDetails } from '@hcworkspace/building-materials-publications/file-generation/model';
import { FileChangesTotalPipe } from './file-changes-total.pipe';

describe('FileChangesTotalPipe', () => {
  let pipe: FileChangesTotalPipe;

  beforeEach(() => {
    pipe = new FileChangesTotalPipe();
  });

  it('should return empty string when input is undefined', () => {
    expect(pipe.transform(undefined)).toBe('');
  });

  it('should return number of total changes', () => {
    const changesDetails: ExportChangesDetails = {
      increase: 3,
      decrease: 2,
      new: 6,
      changed: 1,
    };

    expect(pipe.transform(changesDetails)).toBe('12');
  });

  it('should return zero as number of total changes', () => {
    const changesDetails: ExportChangesDetails = {
      increase: 0,
      decrease: 0,
      new: 0,
      changed: 0,
    };

    expect(pipe.transform(changesDetails)).toBe('0');
  });
});

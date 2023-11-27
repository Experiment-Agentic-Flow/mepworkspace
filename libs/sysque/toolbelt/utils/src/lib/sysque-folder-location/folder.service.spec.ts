import { FolderService } from './folder.service';

describe('FolderService', () => {
  let service: FolderService;

  beforeEach(() => {
    service = new FolderService();
    localStorage.clear();
  });

  it('should store folderChange value', () => {
    service.setFolderChange('test');
    expect(localStorage.getItem('folderChange')).toBe('test');
  });

  it('should retrieve stored folderChange value', () => {
    localStorage.setItem('folderChange', 'test');
    expect(service.getFolderChange()).toBe('test');
  });

  it('should return empty string if no folderChange value is stored', () => {
    expect(service.getFolderChange()).toBe('');
  });
});

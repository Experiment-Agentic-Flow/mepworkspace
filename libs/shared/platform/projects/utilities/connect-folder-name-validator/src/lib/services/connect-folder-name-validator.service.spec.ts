import { hasInvalidCharactersInName } from './connect-folder-name-validator.service';

describe('ConnectFolderNameValidatorService', () => {
  ['folder1', 'folder_2', 'folder-3,folder$name', null, undefined].forEach((folderName) => {
    it('should return true for valid folder names', () => {
      expect(hasInvalidCharactersInName(folderName as string)).toBeFalsy();
    });
  });

  ['folder/name', 'folder:name,folder* name, folder$name?,folder"name,folder <name,folder> name,fold|er name'].forEach(
    (folderName) => {
      it('should return false for invalid folder names', () => {
        expect(hasInvalidCharactersInName(folderName)).toBeTruthy();
      });
    }
  );
});

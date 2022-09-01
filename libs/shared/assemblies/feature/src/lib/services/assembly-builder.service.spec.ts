import { TestBed } from '@angular/core/testing';
import { AssemblyBuilderService } from './assembly-builder.service';

describe('AssemblyBuilderService', () => {
  let assemblyBuilderService: AssemblyBuilderService;

  beforeEach(() => {
    assemblyBuilderService = TestBed.inject(AssemblyBuilderService);
  });

  describe('needToRestoreFolderTreeSelection()', () => {
    [true, false].forEach((value) => {
      it(`should set the needToRestoreFolderTreeSelection state to ${value}`, (done) => {
        assemblyBuilderService.needToRestoreFolderTreeSelection(value);

        assemblyBuilderService.restoreFolderTreeSelection$.subscribe((item) => {
          expect(item).toBe(value);
          done();
        });
      });
    });
  });

  describe('needToRestoreAssembliesSelection()', () => {
    [true, false].forEach((value) => {
      it(`should set the needToRestoreAssembliesSelection state to ${value}`, (done) => {
        assemblyBuilderService.needToRestoreAssembliesSelection(value);

        assemblyBuilderService.restoreAssembliesSelection$.subscribe((item) => {
          expect(item).toBe(value);
          done();
        });
      });
    });
  });
});

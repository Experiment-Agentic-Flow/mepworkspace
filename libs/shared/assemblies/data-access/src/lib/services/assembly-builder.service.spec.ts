import { TestBed } from '@angular/core/testing';
import { AssemblyBuilderService } from './assembly-builder.service';

describe('AssemblyBuilderService', () => {
  let assemblyBuilderService: AssemblyBuilderService;

  beforeEach(() => {
    assemblyBuilderService = TestBed.inject(AssemblyBuilderService);
  });

  describe('restoreFolderTreeSelection()', () => {
    [true, false].forEach((value) => {
      it(`should set the restoreFolderTreeSelection state to ${value}`, (done) => {
        assemblyBuilderService.restoreFolderTreeSelection(value);

        assemblyBuilderService.restoreFolderTreeSelection$.subscribe((item) => {
          expect(item).toBe(value);
          done();
        });
      });
    });
  });

  describe('restoreAssembliesSelection()', () => {
    [true, false].forEach((value) => {
      it(`should set the restoreAssembliesSelection state to ${value}`, (done) => {
        assemblyBuilderService.restoreAssembliesSelection(value);

        assemblyBuilderService.restoreAssembliesSelection$.subscribe((item) => {
          expect(item).toBe(value);
          done();
        });
      });
    });
  });
});

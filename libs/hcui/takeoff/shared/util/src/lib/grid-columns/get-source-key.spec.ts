import { AssemblyCategory, Catalog } from '@hcworkspace/data-models/estimate-models';
import { getSourceKey } from './get-source-key';

describe('getSourceKey', () => {
  describe('Custom catalog', () => {
    it('returns EstimateAssembly when isAssembly is true', () => {
      expect(getSourceKey({ catalog: Catalog.Custom, isAssembly: true, assemblyCategory: undefined }, false)).toBe(
        Catalog.EstimateAssembly
      );
    });

    it('returns EstimateItems when isAssembly is false', () => {
      expect(getSourceKey({ catalog: Catalog.Custom, isAssembly: false, assemblyCategory: undefined }, false)).toBe(
        'EstimateItems'
      );
    });
  });

  describe('TopazComponent catalog', () => {
    it('returns Luckins for UK license', () => {
      expect(
        getSourceKey({ catalog: Catalog.TopazComponent, isAssembly: false, assemblyCategory: undefined }, true)
      ).toBe(Catalog.Luckins);
    });

    it('returns TopazComponent for non-UK license', () => {
      expect(
        getSourceKey({ catalog: Catalog.TopazComponent, isAssembly: false, assemblyCategory: undefined }, false)
      ).toBe(Catalog.TopazComponent);
    });
  });

  describe('ItemLibrary catalog', () => {
    it('returns CustomLibrary', () => {
      expect(
        getSourceKey({ catalog: Catalog.ItemLibrary, isAssembly: false, assemblyCategory: undefined }, false)
      ).toBe('CustomLibrary');
    });
  });

  describe('AssemblyLibrary catalog', () => {
    it('returns Designation when assemblyCategory is Designation', () => {
      expect(
        getSourceKey(
          { catalog: Catalog.AssemblyLibrary, isAssembly: false, assemblyCategory: AssemblyCategory.Designation },
          false
        )
      ).toBe(AssemblyCategory.Designation);
    });

    it('returns AssemblyLibrary for non-Designation assembly category', () => {
      expect(
        getSourceKey({ catalog: Catalog.AssemblyLibrary, isAssembly: false, assemblyCategory: undefined }, false)
      ).toBe(Catalog.AssemblyLibrary);
    });
  });

  it('returns catalog as-is for unrecognised values', () => {
    expect(getSourceKey({ catalog: 'SomeCatalog' as any, isAssembly: false, assemblyCategory: undefined }, false)).toBe(
      'SomeCatalog'
    );
  });
});

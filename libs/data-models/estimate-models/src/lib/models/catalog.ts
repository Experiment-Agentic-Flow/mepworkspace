export enum Catalog {
  Custom = 'Custom', // Items created by the user in the estimate(Estimate Items)
  Luckins = 'Luckins',
  LuckinsIGH = 'LuckinsIGH',
  BuildingData = 'BuildingData',
  Topaz = 'Topaz',
  TopazComponent = 'TopazComponent', // Need to add here temporarily while we transiton to new composed Catalog, at which point this enum can be removed.
  TopazNaElectrical = 'TopazNaElectrical',
  TopazUK = 'TopazUK',
  Assemblies = 'Assemblies',
  ItemLibrary = 'ItemLibrary', // Items created by the user in Custom Library
  CustomAssembly = 'CustomAssembly',
  AssemblyLibrary = 'AssemblyLibrary',
  UpcCode = 'UPCCODE', // Alternate items
  EstimateAssembly = 'EstimateAssembly',
  Typical = 'Typical',
}

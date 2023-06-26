import { FabricExtensionsPolyVertex } from './fabric.extensions.poly-vertex';

describe('FabricExtensionsPolyVertex', () => {
  beforeEach(() => {
    FabricExtensionsPolyVertex.initialize();
  });

  it('should define fabric.PolyVertex', () => {
    expect(fabric.PolyVertex).toBeDefined();
  });
});

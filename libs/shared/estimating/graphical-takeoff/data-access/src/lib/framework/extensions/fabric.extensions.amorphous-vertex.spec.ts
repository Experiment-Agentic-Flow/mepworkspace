import { FabricExtensionsAmorphousVertex } from './fabric.extensions.amorphous-vertex';

describe('FabricExtensionsAmorphousVertex', () => {
  beforeEach(() => {
    FabricExtensionsAmorphousVertex.initialize();
  });

  it('should define fabric.PolyVertex', () => {
    expect(fabric.AmorphousVertex).toBeDefined();
  });
});

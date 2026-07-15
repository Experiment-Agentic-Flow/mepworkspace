jest.mock('@module-federation/runtime', () => ({
  init: jest.fn(),
  loadRemote: jest.fn(),
}));

// Jest compiles specs to CommonJS; declare require so TypeScript accepts it
// without adding 'node' to tsconfig types.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
declare const require: (id: string) => any;

describe('loadFab3DRemote', () => {
  let loadFab3DRemote: (remoteEntry: string) => Promise<void>;
  let mockInit: jest.Mock;
  let mockLoadRemote: jest.Mock;

  beforeEach(() => {
    jest.resetModules();
    // Re-require after resetModules to get a fresh module with loadPromise = undefined
    loadFab3DRemote = require('./fab-3d-remote-loader').loadFab3DRemote;
    const runtime = require('@module-federation/runtime');
    mockInit = runtime.init;
    mockLoadRemote = runtime.loadRemote;

    mockLoadRemote.mockResolvedValue({ default: jest.fn() });
  });

  describe('successful load', () => {
    it('should call init with name mf-host', async () => {
      // Act
      await loadFab3DRemote('https://test.example.com/mf-manifest.json');

      // Assert
      expect(mockInit).toHaveBeenCalledWith(expect.objectContaining({ name: 'mf-host' }));
    });

    it('should call init with the supplied remote entry and esm type', async () => {
      // Act
      await loadFab3DRemote('https://test.example.com/mf-manifest.json');

      // Assert
      expect(mockInit).toHaveBeenCalledWith(
        expect.objectContaining({
          remotes: [{ name: 'fab-3d-provider', entry: 'https://test.example.com/mf-manifest.json', type: 'esm' }],
        })
      );
    });

    it('should call loadRemote with the correct module path', async () => {
      // Act
      await loadFab3DRemote('https://test.example.com/mf-manifest.json');

      // Assert
      expect(mockLoadRemote).toHaveBeenCalledWith('fab-3d-provider/fab-3d-wc', { from: 'runtime' });
    });

    it('should invoke the default export of the loaded module', async () => {
      // Arrange
      const mockDefault = jest.fn();
      mockLoadRemote.mockResolvedValue({ default: mockDefault });

      // Act
      await loadFab3DRemote('https://test.example.com/mf-manifest.json');

      // Assert
      expect(mockDefault).toHaveBeenCalled();
    });

    it('should resolve without error when the remote loads successfully', async () => {
      // Assert
      await expect(loadFab3DRemote('https://test.example.com/mf-manifest.json')).resolves.toBeUndefined();
    });
  });

  describe('caching', () => {
    it('should return the same promise on repeated calls', () => {
      // Act
      const first = loadFab3DRemote('https://test.example.com/mf-manifest.json');
      const second = loadFab3DRemote('https://test.example.com/mf-manifest.json');

      // Assert
      expect(first).toBe(second);
    });

    it('should call init only once across multiple calls', async () => {
      // Act
      await loadFab3DRemote('https://test.example.com/mf-manifest.json');
      await loadFab3DRemote('https://test.example.com/mf-manifest.json');

      // Assert
      expect(mockInit).toHaveBeenCalledTimes(1);
    });

    it('should call loadRemote only once across multiple calls', async () => {
      // Act
      await loadFab3DRemote('https://test.example.com/mf-manifest.json');
      await loadFab3DRemote('https://test.example.com/mf-manifest.json');

      // Assert
      expect(mockLoadRemote).toHaveBeenCalledTimes(1);
    });
  });

  describe('error handling', () => {
    it('should throw when loadRemote rejects', async () => {
      // Arrange
      mockLoadRemote.mockRejectedValue(new Error('network error'));

      // Assert
      await expect(loadFab3DRemote('https://test.example.com/mf-manifest.json')).rejects.toThrow('network error');
    });

    it('should throw when the module has no default export', async () => {
      // Arrange
      mockLoadRemote.mockResolvedValue({ default: null });

      // Assert
      await expect(loadFab3DRemote('https://test.example.com/mf-manifest.json')).rejects.toThrow(
        'fab-3d-viewer remote did not expose a default export'
      );
    });

    it('should throw when loadRemote resolves with null', async () => {
      // Arrange
      mockLoadRemote.mockResolvedValue(null);

      // Assert
      await expect(loadFab3DRemote('https://test.example.com/mf-manifest.json')).rejects.toThrow(
        'fab-3d-viewer remote did not expose a default export'
      );
    });

    it('should reset the cached promise after a failure', async () => {
      // Arrange
      mockLoadRemote.mockRejectedValueOnce(new Error('first error'));

      // Act — first call fails
      try {
        await loadFab3DRemote('https://test.example.com/mf-manifest.json');
      } catch {
        // expected
      }

      // Arrange second call to succeed
      mockLoadRemote.mockResolvedValue({ default: jest.fn() });

      // Act — second call should retry (not return the failed promise)
      await expect(loadFab3DRemote('https://test.example.com/mf-manifest.json')).resolves.toBeUndefined();
    });

    it('should call init again after a failure', async () => {
      // Arrange
      mockLoadRemote.mockRejectedValueOnce(new Error('first error'));

      try {
        await loadFab3DRemote('https://test.example.com/mf-manifest.json');
      } catch {
        // expected
      }

      mockLoadRemote.mockResolvedValue({ default: jest.fn() });
      await loadFab3DRemote('https://test.example.com/mf-manifest.json');

      // Assert — init called once per attempt
      expect(mockInit).toHaveBeenCalledTimes(2);
    });
  });
});

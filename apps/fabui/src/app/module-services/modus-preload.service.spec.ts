import { DOCUMENT } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { ModusComponentName, ModusPreloadService } from './modus-preload.service';

describe('ModusPreloadService', () => {
  let subject: ModusPreloadService;
  let mockContainer: HTMLElement;
  let mockDocument: Document;

  beforeEach(() => {
    jest.resetAllMocks();

    mockContainer = {
      style: { display: '' } as CSSStyleDeclaration,
      setAttribute: jest.fn(),
      appendChild: jest.fn(),
      remove: jest.fn(),
    } as unknown as HTMLElement;

    mockDocument = {
      body: { appendChild: jest.fn() },
      createElement: jest.fn().mockReturnValue(mockContainer),
    } as unknown as Document;

    TestBed.configureTestingModule({
      providers: [ModusPreloadService, { provide: DOCUMENT, useValue: mockDocument }],
    });

    subject = TestBed.inject(ModusPreloadService);
  });

  describe('preloadAll', () => {
    it('should return a promise', () => {
      // Act
      const result = subject.preloadAll();

      // Assert
      expect(result).toBeInstanceOf(Promise);
    });

    it('should return the same cached promise on subsequent calls', () => {
      // Act
      const first = subject.preloadAll();
      const second = subject.preloadAll();

      // Assert
      expect(first).toBe(second);
    });

    it('should trigger preload via requestIdleCallback when available', async () => {
      // Arrange
      jest.spyOn(customElements, 'whenDefined').mockResolvedValue(HTMLElement);
      (global as any).requestIdleCallback = (cb: () => void) => cb();

      // Act
      await subject.preloadAll();

      // Assert
      expect(customElements.whenDefined).toHaveBeenCalled();

      // Cleanup
      delete (global as any).requestIdleCallback;
    });
  });

  describe('preload', () => {
    it('should resolve immediately when passed an empty component array', async () => {
      // Act & Assert
      await expect(subject.preload([])).resolves.toBeUndefined();
      expect(mockDocument.createElement).toHaveBeenCalledWith('div');
      expect((mockDocument.body as any).appendChild).toHaveBeenCalledWith(mockContainer);
      expect(mockContainer.remove).toHaveBeenCalled();
    });

    it('should set container style and aria-hidden attribute', async () => {
      // Act
      await subject.preload([]);

      // Assert
      expect(mockContainer.setAttribute).toHaveBeenCalledWith('aria-hidden', 'true');
      expect((mockContainer.style as any).display).toBe('none');
    });

    it('should resolve immediately when document body is not available', async () => {
      // Arrange
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        providers: [
          ModusPreloadService,
          { provide: DOCUMENT, useValue: { body: null } as unknown as Document },
        ],
      });
      const serviceWithNoBody = TestBed.inject(ModusPreloadService);

      // Act & Assert
      await expect(serviceWithNoBody.preload(['button'])).resolves.toBeUndefined();
    });

    it('should call customElements.whenDefined for each component', async () => {
      // Arrange
      const mockElement = {
        componentOnReady: jest.fn<Promise<void>>().mockResolvedValue(undefined),
      } as unknown as HTMLElement;
      (mockDocument.createElement as jest.Mock).mockImplementation((tag: string) =>
        tag === 'div' ? mockContainer : mockElement
      );
      jest.spyOn(customElements, 'whenDefined').mockResolvedValue(HTMLElement);

      // Act
      await subject.preload(['button' as ModusComponentName]);

      // Assert
      expect(customElements.whenDefined).toHaveBeenCalledWith('modus-wc-button');
    });

    it('should set modalId on the modal element', async () => {
      // Arrange
      const mockElement: any = {};
      (mockDocument.createElement as jest.Mock).mockImplementation((tag: string) =>
        tag === 'div' ? mockContainer : mockElement
      );
      jest.spyOn(customElements, 'whenDefined').mockResolvedValue(HTMLElement);

      // Act
      await subject.preload(['modal' as ModusComponentName]);

      // Assert
      expect(mockElement.modalId).toBe('modus-preload-modal');
    });

    it('should call componentOnReady when available', async () => {
      // Arrange
      const mockElement = {
        componentOnReady: jest.fn<Promise<unknown>>().mockResolvedValue(undefined),
      } as unknown as HTMLElement;
      (mockDocument.createElement as jest.Mock).mockImplementation((tag: string) =>
        tag === 'div' ? mockContainer : mockElement
      );
      jest.spyOn(customElements, 'whenDefined').mockResolvedValue(HTMLElement);

      // Act
      await subject.preload(['icon' as ModusComponentName]);

      // Assert
      expect((mockElement as any).componentOnReady).toHaveBeenCalled();
    });

    it('should silently swallow errors from whenDefined', async () => {
      // Arrange
      jest.spyOn(customElements, 'whenDefined').mockRejectedValue(new Error('define failed'));

      // Act & Assert
      await expect(subject.preload(['badge' as ModusComponentName])).resolves.toBeUndefined();
    });
  });
});

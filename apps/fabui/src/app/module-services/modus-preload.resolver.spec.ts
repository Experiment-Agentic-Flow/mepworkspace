import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { ModusPreloadService } from './modus-preload.service';
import { modusPreloadResolver } from './modus-preload.resolver';

describe('modusPreloadResolver', () => {
  let mockModusPreloadService: { preloadAll: jest.Mock<Promise<void>> };

  beforeEach(() => {
    jest.resetAllMocks();
    mockModusPreloadService = {
      preloadAll: jest.fn<Promise<void>>().mockResolvedValue(undefined),
    };

    TestBed.configureTestingModule({
      providers: [{ provide: ModusPreloadService, useValue: mockModusPreloadService }],
    });
  });

  it('should call preloadAll on the service when invoked', async () => {
    // Act
    const result = TestBed.runInInjectionContext(() => modusPreloadResolver({} as any, {} as any));

    // Assert
    expect(mockModusPreloadService.preloadAll).toHaveBeenCalledTimes(1);
    await firstValueFrom(result as any);
  });

  it('should return an observable that completes when preloadAll resolves', async () => {
    // Arrange
    mockModusPreloadService.preloadAll.mockResolvedValue(undefined);

    // Act & Assert
    const result = TestBed.runInInjectionContext(() => modusPreloadResolver({} as any, {} as any));
    await expect(firstValueFrom(result as any)).resolves.toBeUndefined();
  });
});

import { TestBed } from '@angular/core/testing';
import { CheckpointPoolService } from './checkpoint-pool.service';

describe('CheckpointPoolService', () => {
  const storageKey = 'fabui-shop-checkpoint-pool';

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should load seed checkpoints when storage is empty', () => {
    const service = TestBed.inject(CheckpointPoolService);
    expect(service.checkpoints().some((cp) => cp.id === 'cp-cutting')).toBe(true);
  });

  it('should persist enable/disable changes to localStorage', () => {
    const service = TestBed.inject(CheckpointPoolService);
    service.setEnabled('cp-fitting', true);

    const raw = localStorage.getItem(storageKey);
    expect(raw).toBeTruthy();
    const stored = JSON.parse(raw!) as { id: string; isEnabled: boolean }[];
    expect(stored.find((cp) => cp.id === 'cp-fitting')?.isEnabled).toBe(true);
  });

  it('should persist checkpoint updates to localStorage', () => {
    const service = TestBed.inject(CheckpointPoolService);
    service.updateCheckpoint('cp-cutting', { name: 'Laser Cut' });

    const raw = localStorage.getItem(storageKey);
    expect(raw).toBeTruthy();
    const stored = JSON.parse(raw!) as { id: string; name: string }[];
    expect(stored.find((cp) => cp.id === 'cp-cutting')?.name).toBe('Laser Cut');
  });
});

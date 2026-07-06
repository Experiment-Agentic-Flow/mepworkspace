import { WorkPackageBoardHighlightService } from './work-package-board-highlight.service';
import { WorkPackage } from '../models/work-package.model';

describe('WorkPackageBoardHighlightService', () => {
  let service: WorkPackageBoardHighlightService;

  const wp = (id: string, splitFromId?: string): WorkPackage =>
    ({
      id,
      splitFromId,
    }) as WorkPackage;

  beforeEach(() => {
    service = new WorkPackageBoardHighlightService();
  });

  it('should toggle highlight by work package id', () => {
    service.toggle('wp-a');
    expect(service.highlightedWpId()).toBe('wp-a');
    expect(service.isHighlighted(wp('wp-a'))).toBe(true);
    expect(service.isHighlighted(wp('wp-b'))).toBe(false);

    service.toggle('wp-a');
    expect(service.highlightedWpId()).toBeNull();
  });

  it('should highlight split siblings by splitFromId', () => {
    service.toggle('parent-id');
    expect(service.isHighlighted(wp('wp-a-S1', 'parent-id'))).toBe(true);
    expect(service.isHighlighted(wp('wp-a-S2', 'parent-id'))).toBe(true);
  });

  it('should clear highlight', () => {
    service.toggle('wp-a');
    service.clear();
    expect(service.highlightedWpId()).toBeNull();
  });
});

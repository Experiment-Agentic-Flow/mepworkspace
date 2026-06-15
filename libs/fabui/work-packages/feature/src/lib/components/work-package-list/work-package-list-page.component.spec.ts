import { TestBed } from '@angular/core/testing';
import { describe, expect, it, beforeEach } from '@jest/globals';
import { WorkPackageListPageComponent } from './work-package-list-page.component';

describe('WorkPackageListPageComponent', () => {
  let subject: WorkPackageListPageComponent;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    subject = TestBed.runInInjectionContext(() => new WorkPackageListPageComponent());
  });

  it('should create', () => {
    expect(subject).toBeTruthy();
  });

  it('should toggle panel open state', () => {
    expect(subject.isPanelOpen()).toBe(false);
    subject.togglePanel();
    expect(subject.isPanelOpen()).toBe(true);
    subject.togglePanel();
    expect(subject.isPanelOpen()).toBe(false);
  });

  it('should open panel', () => {
    subject.openPanel();
    expect(subject.isPanelOpen()).toBe(true);
  });

  it('should close panel', () => {
    subject.openPanel();
    subject.closePanel();
    expect(subject.isPanelOpen()).toBe(false);
  });

  it('should select filter tool and open panel', () => {
    subject.onToolbarToolSelected({ id: 'filter' });
    expect(subject.activeTool()).toBe('filter');
    expect(subject.isPanelOpen()).toBe(true);
  });

  it('should select settings tool and open panel', () => {
    subject.onToolbarToolSelected({ id: 'settings' });
    expect(subject.activeTool()).toBe('settings');
    expect(subject.isPanelOpen()).toBe(true);
  });

  it('should select add tool and open panel', () => {
    subject.onToolbarToolSelected({ id: 'add' });
    expect(subject.activeTool()).toBe('add');
    expect(subject.isPanelOpen()).toBe(true);
  });

  it('should clear active tool and close panel on null selection', () => {
    subject.openPanel();
    subject.onToolbarToolSelected(null);
    expect(subject.activeTool()).toBeNull();
    expect(subject.isPanelOpen()).toBe(false);
  });

  it('should return default toolbar tools', () => {
    expect(subject.toolbarTools()).toEqual(['filter', 'settings', 'add']);
  });
});

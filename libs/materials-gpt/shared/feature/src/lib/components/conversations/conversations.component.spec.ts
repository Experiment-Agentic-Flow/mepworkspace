import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { ConversationsComponent } from './conversations.component';
import { SidebarFacade } from '@hcworkspace/materials-gpt/shared/data-access';
import { Router } from '@angular/router';
import { BehaviorSubject } from 'rxjs';

class SidebarFacadeMock {
  threads$ = new BehaviorSubject([
    { id: '1', name: 'Thread 1' },
    { id: '2', name: 'Thread 2' },
  ]);
  openThread$ = new BehaviorSubject<string | null>(null);
  loadThreads = jest.fn();
  deleteThread = jest.fn();
  openThread = jest.fn();
}

class RouterMock {
  url = '/feedme';
  navigate = jest.fn();
}

describe('ConversationsComponent', () => {
  let component: ConversationsComponent;
  let fixture: ComponentFixture<ConversationsComponent>;
  let sidebarFacade: SidebarFacadeMock;
  let router: RouterMock;

  beforeEach(async () => {
    sidebarFacade = new SidebarFacadeMock();
    router = new RouterMock();
    await TestBed.configureTestingModule({
      imports: [ConversationsComponent],
      providers: [
        { provide: SidebarFacade, useValue: sidebarFacade },
        { provide: Router, useValue: router },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(ConversationsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load threads on init', () => {
    expect(sidebarFacade.loadThreads).toHaveBeenCalled();
    expect(component.threads.length).toBe(2);
  });

  it('should update threads from facade observable', () => {
    sidebarFacade.threads$.next([{ id: '3', name: 'Thread 3' }]);
    expect(component.threads).toEqual([{ id: '3', name: 'Thread 3' }]);
  });

  it('should set selectedThreadId from openThread$', () => {
    sidebarFacade.openThread$.next('thread-xyz');
    expect(component.selectedThreadId).toBe('thread-xyz');
  });

  it('should call deleteThread on deleteThread()', () => {
    component.deleteThread('1');
    expect(sidebarFacade.deleteThread).toHaveBeenCalledWith('1');
  });

  it('should call openThread and navigate if url starts with /feedme', () => {
    component.openThread('2');
    expect(component.selectedThreadId).toBe('2');
    expect(router.navigate).toHaveBeenCalledWith(['/home']);
    expect(sidebarFacade.openThread).toHaveBeenCalledWith('2');
  });

  it('should call openThread without navigation if url does not start with /feedme', () => {
    router.url = '/other';
    component.openThread('3');
    expect(router.navigate).not.toHaveBeenCalled();
    expect(sidebarFacade.openThread).toHaveBeenCalledWith('3');
  });

  it('should show and hide menu for thread', () => {
    component.openMenuForThread('1');
    expect(component.openedMenuThreadId).toBe('1');
    expect(component.isMenuVisible).toBe(true);
    component.openMenuForThread('1');
    expect(component.openedMenuThreadId).toBeNull();
    expect(component.isMenuVisible).toBe(false);
  });

  it('should handle showMenu event', () => {
    const event = { stopPropagation: jest.fn() } as any;
    component.showMenu(event, '2');
    expect(event.stopPropagation).toHaveBeenCalled();
    expect(component.openedMenuThreadId).toBe('2');
    expect(component.isMenuVisible).toBe(true);
  });

  it('should handle onMenuHidden', () => {
    component.isMenuVisible = false;
    component.openedMenuThreadId = '1';
    component.onMenuHidden();
    expect(component.openedMenuThreadId).toBeNull();
  });

  it('should handle onMenuItemClick', () => {
    const event = { itemData: { threadId: '2' } } as any;
    component.openedMenuThreadId = '2';
    component.onMenuItemClick(event);
    expect(sidebarFacade.deleteThread).toHaveBeenCalledWith('2');
    expect(component.openedMenuThreadId).toBeNull();
  });

  it('should close menu on threads scroll', () => {
    component.isMenuVisible = true;
    component.openedMenuThreadId = '1';
    component.onThreadsScroll();
    expect(component.isMenuVisible).toBe(false);
    expect(component.openedMenuThreadId).toBeNull();
  });
});

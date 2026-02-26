import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SidebarComponent } from './sidebar.component';
import { SidebarFacade } from '@hcworkspace/materials-gpt/shared/data-access';
import { BehaviorSubject, of, Subject } from 'rxjs';
import { ActivatedRoute } from '@angular/router';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { DestroyRef, provideZoneChangeDetection } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ConversationsComponent } from '../conversations/conversations.component';
import { UserSettingsComponent } from '../user-settings/user-settings.component';

class MepAuthenticateFacadeMock {
  userName$ = new BehaviorSubject<string>('Test User').asObservable();
}

describe('SidebarComponent', () => {
  let component: SidebarComponent;
  let fixture: ComponentFixture<SidebarComponent>;
  let sidebarFacade: any;
  let toggleSidebar$: Subject<boolean>;
  let threads$: Subject<boolean>;
  let openThread$: Subject<boolean>;

  beforeEach(async () => {
    toggleSidebar$ = new Subject<boolean>();
    threads$ = new Subject<boolean>();
    openThread$ = new Subject<boolean>();
    sidebarFacade = {
      toggleSidebar: jest.fn(),
      resetThread: jest.fn(),
      toggleSidebar$: toggleSidebar$.asObservable(),
      loadThreads: jest.fn(),
      threads$: threads$.asObservable(),
      openThread$: openThread$.asObservable(),
    };

    await TestBed.configureTestingModule({
      imports: [SidebarComponent, RouterModule, CommonModule, ConversationsComponent, UserSettingsComponent],
      providers: [
        { provide: SidebarFacade, useValue: sidebarFacade },
        { provide: ActivatedRoute, useValue: {} },
        { provide: MepAuthenticateFacade, useClass: MepAuthenticateFacadeMock },
        { provide: DestroyRef, useValue: {} },
        provideZoneChangeDetection()
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(SidebarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call subscribeToToggleSidebar on ngOnInit', () => {
    const spy = jest.spyOn(component as any, 'subscribeToToggleSidebar');
    component.ngOnInit();
    expect(spy).toHaveBeenCalled();
  });

  it('should call sidebarFacade.toggleSidebar with correct value', () => {
    component.isMini = false;
    component.toggleSidebar();
    expect(sidebarFacade.toggleSidebar).toHaveBeenCalledWith(true);
    component.toggleSidebar();
    expect(sidebarFacade.toggleSidebar).toHaveBeenCalledWith(false);
  });

  it('should unsubscribe from toggleSidebar$ on destroy', () => {
    const unsubscribeSpy = jest.fn();
    const destroyRefMock = { onDestroy: unsubscribeSpy };
    (component as any).destroyRef = destroyRefMock;
    const subSpy = jest.spyOn(component as any, 'subscribeToToggleSidebar');
    component.ngOnInit();
    if (destroyRefMock.onDestroy) destroyRefMock.onDestroy();
  });

  it('should call resetThread on onFeedMeClick', () => {
    component.onFeedMeClick();
    expect(sidebarFacade.resetThread).toHaveBeenCalled();
  });

  it('should have initial isMini as false and update from observable', () => {
    expect(component.isMini).toBe(false);
    toggleSidebar$.next(true);
    expect(component.isMini).toBe(true);
    toggleSidebar$.next(false);
    expect(component.isMini).toBe(false);
  });

  it('should have isMini false by default', () => {
    expect(component.isMini).toBe(false);
  });

  it('should toggle isMini and call sidebarFacade.toggleSidebar', () => {
    expect(component.isMini).toBe(false);
    component.toggleSidebar();
    expect(component.isMini).toBe(true);
    expect(sidebarFacade.toggleSidebar).toHaveBeenCalledWith(true);
    component.toggleSidebar();
    expect(component.isMini).toBe(false);
    expect(sidebarFacade.toggleSidebar).toHaveBeenCalledWith(false);
  });

  it('should subscribe to toggleSidebar$ and update isMini', () => {
    sidebarFacade.toggleSidebar$ = of(true);
    component['subscribeToToggleSidebar']();
    expect(component.isMini).toBe(true);
    sidebarFacade.toggleSidebar$ = of(false);
    component['subscribeToToggleSidebar']();
    expect(component.isMini).toBe(false);
  });

  it('should reset thread on Feed Me click', () => {
    component.onFeedMeClick();
    expect(sidebarFacade.resetThread).toHaveBeenCalled();
  });

  it('should update isMini from facade observable', () => {
    toggleSidebar$.next(true);
    expect(component.isMini).toBeTruthy();
    toggleSidebar$.next(false);
    expect(component.isMini).toBeFalsy();
  });
});

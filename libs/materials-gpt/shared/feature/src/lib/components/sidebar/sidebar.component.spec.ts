import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SidebarComponent } from './sidebar.component';
import { SidebarFacade } from '@hcworkspace/materials-gpt/shared/data-access';
import { BehaviorSubject, of } from 'rxjs';
import { ActivatedRoute } from '@angular/router';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';

class MepAuthenticateFacadeMock {
  userName$ = new BehaviorSubject<string>('Test User').asObservable();
}

describe('SidebarComponent', () => {
  let component: SidebarComponent;
  let fixture: ComponentFixture<SidebarComponent>;
  let sidebarFacade: any;

  beforeEach(async () => {
    sidebarFacade = {
      toggleSidebar: jest.fn(),
      toggleSidebar$: of(false),
    };

    await TestBed.configureTestingModule({
      imports: [SidebarComponent],
      providers: [
        { provide: SidebarFacade, useValue: sidebarFacade },
        { provide: ActivatedRoute, useValue: {} },
        { provide: MepAuthenticateFacade, useClass: MepAuthenticateFacadeMock },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(SidebarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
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
});

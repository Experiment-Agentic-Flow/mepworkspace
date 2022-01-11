import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { NavigationFacade } from '@hcworkspace/shared/navigation/data-access';
import { MockComponent, MockService } from 'ng-mocks';
import { CompareDrawingsToolbarComponent } from '../../components/compare-drawings/compare-drawings-toolbar/compare-drawings-toolbar.component';

import { CompareDrawingsBaseComponent } from './compare-drawings-base.component';

describe('CompareDrawingsBaseComponent', () => {
  let component: CompareDrawingsBaseComponent;
  let fixture: ComponentFixture<CompareDrawingsBaseComponent>;
  let navigationFacade: NavigationFacade;

  beforeEach(async () => {
    navigationFacade = MockService(NavigationFacade);

    await TestBed.configureTestingModule({
      declarations: [ 
        CompareDrawingsBaseComponent,
        MockComponent(CompareDrawingsToolbarComponent)
      ],
      providers: [
        { provide: NavigationFacade, useFactory: () => navigationFacade }
      ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CompareDrawingsBaseComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should close left navigation panel', () => {
    spyOn(component,'updateSideBarSettings');
    component.ngOnInit();
    expect(component.updateSideBarSettings).toHaveBeenCalledWith(false);
  });

  it('should emit deactivate drawing compare mode event to graphical takeoff', () => {
    spyOn(component.deactivateDrawingCompareMode, 'emit');
    component.onDeactivateDrawingCompareMode();
    expect(component.deactivateDrawingCompareMode.emit).toHaveBeenCalled();
  });

  it('should open left navigation panel', () => {
    spyOn(component,'updateSideBarSettings');
    component.ngOnDestroy();
    expect(component.updateSideBarSettings).toHaveBeenCalledWith(true);
  });

  it('should update the settings for sidebar when updateSideBarSettings is called', fakeAsync(() => {
    spyOn(navigationFacade,'setIsSidebarShown');
    component.updateSideBarSettings(true);
    tick(100);
    fixture.detectChanges()

    fixture.whenStable().then(() => {
      expect(navigationFacade.setIsSidebarShown).toHaveBeenCalled();
    })
  }));
});

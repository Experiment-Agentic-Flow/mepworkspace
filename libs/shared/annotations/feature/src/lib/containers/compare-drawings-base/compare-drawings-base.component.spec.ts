import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NavigationFacade } from '@hcworkspace/shared/navigation/data-access';
import { MockComponent, MockService } from 'ng-mocks';
import { CompareDrawingsToolbarComponent } from '../../components/compare-drawings-toolbar/compare-drawings-toolbar.component';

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
    spyOn(navigationFacade,'setIsSidebarShown');
    component.ngOnInit();
    expect(navigationFacade.setIsSidebarShown).toHaveBeenCalledWith(false);
  });

  it('should emit deactivate drawing compare mode event to graphical takeoff', () => {
    spyOn(component.deactivateDrawingCompareModeInBase, 'emit');
    component.onDeactivateDrawingCompareModeInBase();
    expect(component.deactivateDrawingCompareModeInBase.emit).toHaveBeenCalled();
  });

  it('should open left navigation panel', () => {
    spyOn(navigationFacade,'setIsSidebarShown');
    component.ngOnDestroy();
    expect(navigationFacade.setIsSidebarShown).toHaveBeenCalledWith(true);
  });
});

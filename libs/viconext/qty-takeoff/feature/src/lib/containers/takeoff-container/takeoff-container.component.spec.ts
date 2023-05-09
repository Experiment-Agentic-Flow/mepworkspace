import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TakeoffContainerComponent } from './takeoff-container.component';
import { LocalStorageService } from '@hcworkspace/shared/utilities/web-storage';

describe('TakeoffContainerComponent', () => {
  let component: TakeoffContainerComponent;
  let fixture: ComponentFixture<TakeoffContainerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TakeoffContainerComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TakeoffContainerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should be configured to load the component with the newly calculated canvas and bottom panel sizes based on the locally stored split size', () => {
    const localStorageService = TestBed.inject(LocalStorageService);
    spyOn(localStorageService, 'get').and.returnValue(50);
    component.ngOnInit();
    fixture.detectChanges();
    expect(component.bottomPanelSplitSize).toBe(50);
  });

  it('should store the size of the bottom panel in local storage when dragging the slider', () => {
    const localStorageService = TestBed.inject(LocalStorageService);
    const localStorageSpy = spyOn(localStorageService, 'set');    
    fixture.detectChanges();
    component.onDragEnd({ sizes: [35, 65] });
    expect(localStorageSpy).toHaveBeenCalledOnceWith(component.splitSizeStorageKey, 65);
  });
  
});

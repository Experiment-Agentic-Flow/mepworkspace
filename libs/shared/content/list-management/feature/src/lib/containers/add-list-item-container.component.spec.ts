import { ComponentFixture, TestBed, waitForAsync } from "@angular/core/testing";
import { AddListItemContainerComponent } from "./add-list-item-container.component";

describe('AddListItemContainerComponent', () => {
    let component: AddListItemContainerComponent;
    let fixture: ComponentFixture<AddListItemContainerComponent>;
  
    beforeEach(waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [],
        declarations: [
          AddListItemContainerComponent,
        ],
        providers: [],
      }).compileComponents();
    }));
  
    function initComponent() {
      fixture = TestBed.createComponent(AddListItemContainerComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    }

    it('should create', () => {
        initComponent();
        expect(component).toBeTruthy();
    });

    describe('onClose', () => {
        it('should emit true', () => {
            initComponent();
            spyOn(component.isClosed, 'emit');
            component.onClose();
            expect(component.isClosed.emit).toHaveBeenCalledWith(true);
        });
        it('should set isOpen to false', () => {
            initComponent();
            component.isOpen = true;
            component.onClose();
            expect(component.isOpen).toBeFalsy();
        });
    });

    describe('clickOnOutsideOfSliderPanel', () => {   
        it('should set isOpen to false when the current target is equal to the target', () => {
            initComponent();
            component.isOpen = true;
            component.clickOnOutsideOfSliderPanel(new MouseEvent('click'));
            expect(component.isOpen).toBeFalsy();
        });
        it('should emit true the current target is equal to the target', () => {
            initComponent();
            spyOn(component.isClosed, 'emit');
            component.clickOnOutsideOfSliderPanel(new MouseEvent('click'));
            expect(component.isClosed.emit).toHaveBeenCalledWith(true);
        });
    });

    describe('getImageSource', () => { 
      it('should return the correct image source', () => {
        initComponent();
        const result = component.getImageSource('Library');
        expect(result).toEqual('/assets/shared/images/library.svg');
      });
    });
});
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { CheckmarkListItemComponent } from './checkmark-list-item.component';
import { By } from '@angular/platform-browser';


interface MockItem {
    id: number;
    name: string;
}

describe('CheckmarkListItemComponent', () => {
    let component: CheckmarkListItemComponent<MockItem>;
    let fixture: ComponentFixture<CheckmarkListItemComponent<MockItem>>;


    beforeEach(async () => {
        await TestBed.configureTestingModule({
            declarations: [CheckmarkListItemComponent],
            providers: [
              provideZoneChangeDetection()
            ]
        }).compileComponents();


        fixture = TestBed.createComponent(CheckmarkListItemComponent<MockItem>);
        component = fixture.componentInstance;
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should display the displayText input', () => {
        component.displayText = 'Test Item';
        fixture.detectChanges();
    
        const textElement = fixture.debugElement.query(By.css('div')).nativeElement;
        expect(textElement.textContent).toContain('Test Item');
    });

    it('should emit itemSelected when clicked', () => {
        const mockItem = { id: 1, name: 'Test Item' } as MockItem;
        component.item = mockItem;
    
        jest.spyOn(component.itemSelected, 'emit');
    
        component.onItemSelect();
    
        expect(component.itemSelected.emit).toHaveBeenCalledWith(mockItem);
    });

    it('should apply the selected-item class when item is selected', () => {
        const mockItem = { id: 1, name: 'Test Item' } as MockItem;
        component.item = mockItem;
        component.selectedItem = mockItem;
    
        fixture.detectChanges();
    
        const itemElement = fixture.debugElement.query(By.css('.item'));
        expect(itemElement.classes['selected-item']).toBeTruthy();
    });
    
    it('should not apply the selected-item class when item is not selected', () => {
        const mockItem = { id: 1, name: 'Test Item' } as MockItem;
        const anotherItem = { id: 2, name: 'Another Item' } as MockItem;
        component.item = mockItem;
        component.selectedItem = anotherItem;
    
        fixture.detectChanges();
    
        const itemElement = fixture.debugElement.query(By.css('.item'));
        expect(itemElement.classes['selected-item']).toBeFalsy();
    });
})
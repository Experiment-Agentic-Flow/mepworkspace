import { CommonModule } from '@angular/common';
import { DebugElement } from '@angular/core';
import { TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { MEPColumnPickerComponent } from './column-picker.component';

describe('MEPColumnPickerComponent', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [CommonModule, DevextremeTestDoublesModule, TranslocoTestingModule],
        declarations: [MEPColumnPickerComponent],
        providers: [],
      }).compileComponents();
    })
  );

  it('should create', () => {
    const fixture = TestBed.createComponent(MEPColumnPickerComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  describe('Height', () => {
    it('should set the max height when specified', () => {
      const fixture = TestBed.createComponent(MEPColumnPickerComponent);
      fixture.componentInstance.maxHeight = '400px';
      fixture.detectChanges();

      const container = fixture.debugElement.query(By.css("[data-test='itemsContainer']"))
        .nativeElement as HTMLDivElement;
      expect(container.style.maxHeight).toEqual('400px');
    });
  });

  describe('Show / Hide items(s)', () => {
    it('should display the item text', () => {
      const fixture = TestBed.createComponent(MEPColumnPickerComponent);
      fixture.componentInstance.items = [{ key: '1', text: 'item-text', isSelected: true }];

      // Act
      fixture.detectChanges();

      // Assert
      const item = fixture.debugElement.query(By.css("[data-test='itemText']")).nativeElement as HTMLLabelElement;
      expect(item.innerText).toEqual('item-text');
    });

    it('should display the items as selected when marked as selected', () => {
      const fixture = TestBed.createComponent(MEPColumnPickerComponent);
      fixture.componentInstance.items = [{ key: '1', text: 'item-text', isSelected: true }];

      // Act
      fixture.detectChanges();

      // Assert
      const item = fixture.debugElement.query(By.css("[data-test='itemCheck'] ")).nativeElement as HTMLInputElement;
      expect(item.checked).toBeTruthy();
    });

    it('should NOT display the item as selected when marked as hidden', () => {
      const fixture = TestBed.createComponent(MEPColumnPickerComponent);
      fixture.componentInstance.items = [{ key: '1', text: 'item-text', isSelected: false }];

      // Act
      fixture.detectChanges();

      // Assert
      const item = fixture.debugElement.query(By.css("[data-test='itemSelect']")).nativeElement as HTMLInputElement;
      expect(item.checked).toBeFalsy();
    });

    it('should emit a selection changed event containing the item when selected', () => {
      const fixture = TestBed.createComponent(MEPColumnPickerComponent);
      fixture.componentInstance.items = [
        { key: '1', isSelected: false },
        { key: '2', isSelected: true },
      ] as any;
      fixture.componentInstance.selectionChanged.emit = jasmine.createSpy('emit');
      fixture.detectChanges();

      // Act
      const item = fixture.debugElement.query(By.css("[data-test='itemSelect']")).nativeElement as HTMLInputElement;
      item.click();

      // Assert
      expect(fixture.componentInstance.selectionChanged.emit).toHaveBeenCalledWith({
        selection: [{ key: '1', isSelected: true }],
      });
    });

    it('should emit a selection changed event containing the key when de-selected', () => {
      const fixture = TestBed.createComponent(MEPColumnPickerComponent);
      fixture.componentInstance.items = [
        { key: '1', isSelected: true },
        { key: '2', isSelected: true },
      ] as any;
      fixture.componentInstance.selectionChanged.emit = jasmine.createSpy('emit');
      fixture.detectChanges();

      // Act
      const item = fixture.debugElement.query(By.css("[data-test='itemSelect']")).nativeElement as HTMLInputElement;
      item.click();

      // Assert
      expect(fixture.componentInstance.selectionChanged.emit).toHaveBeenCalledWith({
        selection: [{ key: '1', isSelected: false }],
      });
    });

    it('should NOT allow the last remaining item to be de-selected when clicked', () => {
      const fixture = TestBed.createComponent(MEPColumnPickerComponent);
      fixture.componentInstance.items = [
        { key: '1', text: 'item-text', isSelected: true },
        { key: '2', text: '', isSelected: true },
      ];
      fixture.detectChanges();

      fixture.componentInstance.selectionChanged.emit = jasmine.createSpy('emit');
      let itemSelections = fixture.debugElement.queryAll(By.css("[data-test='itemSelect']")) as DebugElement[];
      itemSelections[0].nativeElement.click();

      // Act
      itemSelections[1].nativeElement.click();

      // Assert
      const itemCheckBox = fixture.debugElement.query(By.css("[data-test='itemCheck'] "))
        .nativeElement as HTMLInputElement;

      expect(itemCheckBox.checked).toBeTruthy();
      expect(fixture.componentInstance.selectionChanged.emit).toHaveBeenCalledTimes(1);
    });

    it('should keep the item selected when the item checkbox is clicked and it is the last remaining item', () => {
      const fixture = TestBed.createComponent(MEPColumnPickerComponent);
      fixture.componentInstance.items = [
        { key: '1', text: 'item-text', isSelected: true },
        { key: '2', text: '', isSelected: true },
      ];
      fixture.detectChanges();

      fixture.componentInstance.selectionChanged.emit = jasmine.createSpy('emit');
      let itemCheckBoxes = fixture.debugElement.queryAll(By.css("[data-test='itemCheck']")) as DebugElement[];
      itemCheckBoxes[0].nativeElement.click();

      // Act
      itemCheckBoxes[1].nativeElement.click();

      // Assert
      expect(itemCheckBoxes[1].nativeElement.checked).toBeTruthy();
    });

    it('should NOT keep the item selected when the item checkbox is clicked and it is NOT the last remaining item', () => {
      const fixture = TestBed.createComponent(MEPColumnPickerComponent);
      fixture.componentInstance.items = [
        { key: '1', text: 'item-text', isSelected: true },
        { key: '2', text: '', isSelected: true },
      ];
      fixture.detectChanges();

      fixture.componentInstance.selectionChanged.emit = jasmine.createSpy('emit');
      let itemCheckBoxes = fixture.debugElement.queryAll(By.css("[data-test='itemCheck']")) as DebugElement[];

      // Act
      itemCheckBoxes[0].nativeElement.click();

      // Assert
      expect(itemCheckBoxes[0].nativeElement.checked).toBeFalsy();
    });
  });
});

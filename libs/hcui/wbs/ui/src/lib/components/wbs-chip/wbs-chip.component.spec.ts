import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { WbsNodeExtended } from '@hcworkspace/data-models/estimate-models';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';

import { WbsChipComponent } from './wbs-chip.component';

describe('WbsChipComponent', () => {
  let component: WbsChipComponent;
  let fixture: ComponentFixture<WbsChipComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [WbsChipComponent],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(WbsChipComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('#wbsChip element', () => {
    it('should contain the cancel icons', () => {
      component.selectedItem = <WbsNodeExtended>{
        treeName: 'Area 2',
        nodeName: 'Level 1',
        id: '1',
        isSelected: true,
      };
      fixture.detectChanges();

      const wbsChipSpan = fixture.debugElement.query(By.css('#wbsChip'));
      expect(wbsChipSpan.nativeElement.innerHTML).toContain(`class="ticons ticons-cancel"></i>`);
    });

    it('on click() should call onChipRemoval()', () => {
      component.selectedItem = <WbsNodeExtended>{
        treeName: 'Area',
        nodeName: 'Level x',
        id: '7',
        isSelected: true,
      };
      fixture.detectChanges();
      spyOn(component.chipRemoved, 'emit');
      const wbsChipSpan = fixture.debugElement.query(By.css('#wbsChip')).nativeElement;

      wbsChipSpan.click();

      expect(component.chipRemoved.emit).toHaveBeenCalledTimes(1);
      expect(component.chipRemoved.emit).toHaveBeenCalledWith(component.selectedItem);
    });
  });

  it('tree-name div should display the tree category name', () => {
    const wbsNode = <WbsNodeExtended>{
      treeName: 'Area',
      nodeName: 'Level x',
      id: '7',
      isSelected: true,
    };
    component.selectedItem = wbsNode;
    fixture.detectChanges();

    const treeNameDiv = fixture.debugElement.query(By.css('.tree-name'));

    expect(treeNameDiv).toBeDefined();
    expect(treeNameDiv.nativeElement.innerHTML.trim()).toEqual(
      'en.workBreakdownStructure.treeNames.' + wbsNode.treeName
    );
  });

  it('wbs-display-value div should display the nodeName', () => {
    const wbsNode = <WbsNodeExtended>{
      treeName: 'Area',
      nodeName: 'Level x',
      id: '7',
      isSelected: true,
    };
    component.selectedItem = wbsNode;
    fixture.detectChanges();

    const wbsValueDiv = fixture.debugElement.query(By.css('.wbs-display-value'));

    expect(wbsValueDiv).toBeDefined();
    expect(wbsValueDiv.nativeElement.innerHTML.trim()).toEqual(wbsNode.nodeName);
  });

  it('should set the chip color using the selectedItem color', () => {
    const chipColor = 'blue';
    const wbsNode = <WbsNodeExtended>{
      id: '1',
      nodeName: 'Area 1',
      treeName: 'Area',
      color: chipColor,
      isSelected: true,
    };
    component.selectedItem = wbsNode;
    fixture.detectChanges();

    const wbsTagWrapper = fixture.debugElement.query(By.css('.wbs-tag-wrapper'));

    expect(wbsTagWrapper).toBeDefined();
    expect(wbsTagWrapper.nativeElement.style.color).toEqual(chipColor);
  });

  describe('simple mode', () => {
    it('should not display the category name when simpleMode', () => {
      component.selectedItem = <WbsNodeExtended>{
        treeName: 'System',
        nodeName: 'Level',
        id: '56',
        isSelected: true,
      };
      component.isSimpleMode = true;
      fixture.detectChanges();

      const treeNameDiv = fixture.debugElement.query(By.css('.tree-name'));
      expect(treeNameDiv).toBeNull();
    });

    it('should not display the X cancel button when simpleMode', () => {
      component.selectedItem = <WbsNodeExtended>{
        treeName: 'Area 2',
        nodeName: 'Level 1',
        id: '1',
        isSelected: true,
      };
      component.isSimpleMode = true;
      fixture.detectChanges();

      const cancelBtnSpan = fixture.debugElement.query(By.css('#wbsChip'));
      expect(cancelBtnSpan).toBeNull();
    });
  });
});

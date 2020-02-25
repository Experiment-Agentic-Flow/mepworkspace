import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { EstimateWbsItemRowComponent } from './estimate-wbs-item-row.component';
import { Key } from 'wijmo/wijmo';
import { WbsDto } from '../../../../../../../../apps/twineui/src/app/dto/wbs';
import { EstimateWbsItem } from '../../add-estimate-item';

describe('EstimateWbsItemRowComponent', () => {
  let component: EstimateWbsItemRowComponent;
  let fixture: ComponentFixture<EstimateWbsItemRowComponent>;
  let wbs = new EstimateWbsItem();

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [EstimateWbsItemRowComponent]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EstimateWbsItemRowComponent);
    component = fixture.componentInstance;
    component.wbs = new EstimateWbsItem();
    component.wbs.code = "2000";
    component.wbs.name = "Concrete Materials";
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should check onkeypress expand or collapse', () => {
    let event = { keyCode: Key.Space, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    component.onKeyPressWbsRowControl(event);
    expect(event.preventDefault).toHaveBeenCalled();
    expect(event.stopPropagation).toHaveBeenCalled();
    event = { keyCode: Key.Enter, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    component.onKeyPressWbsRowControl(event);
    expect(event.preventDefault).not.toHaveBeenCalled();
    expect(event.stopPropagation).not.toHaveBeenCalled();
  });

  it('should validate onKeyUp Expand or collapse', () => {
    component.onKeyupExpandOrCollapse({ keyCode: Key.Enter } as KeyboardEvent);
    component.onExpandOrCollapseClick();
    expect(component.onExpandOrCollapseClick).toBeTruthy();
    fixture.detectChanges();

    component.onKeyupExpandOrCollapse({ keyCode: Key.Space } as KeyboardEvent);
    component.onExpandOrCollapseClick();
    expect(component.onExpandOrCollapseClick).toBeTruthy();
    fixture.detectChanges();
  });

  it('should validate onKeyUp Expand or collapse 1', () => {
    component.onKeyupRowClicked({ keyCode: Key.Enter } as KeyboardEvent);
    // component.rowClicked();
    fixture.detectChanges();

    component.onKeyupRowClicked({ keyCode: Key.Space } as KeyboardEvent);
    // component.rowClicked();
    fixture.detectChanges();
  });

  it('should check background color', () => {
    let wbs = new EstimateWbsItem();
    wbs.levelNo = 1;
    component.setWbs = wbs;
    expect(component.backgroundColor).toBe('#E0E0E0');
    wbs.levelNo = 2;
    component.setWbs = wbs;
    expect(component.backgroundColor).toBe('#E5E5E5');
    wbs.levelNo = 3;
    component.setWbs = wbs;
    expect(component.backgroundColor).toBe('#E8E8E8');
    wbs.levelNo = 4;
    component.setWbs = wbs;
    expect(component.backgroundColor).toBe('#F0F0F0');
    wbs.levelNo = 5;
    component.setWbs = wbs;
    expect(component.backgroundColor).toBe('#F5F5F5');
    wbs.levelNo = 6;
    component.setWbs = wbs;
    expect(component.backgroundColor).toBe('#F8F8F8');
    wbs.levelNo = 7;
    component.setWbs = wbs;
    expect(component.backgroundColor).toBe('#FBFAFA');
  });

  it('codeNameSeperator', () => {
    let wbs = new EstimateWbsItem();
    wbs.code = '1000';
    wbs.name = 'Test'
    component.codeNameSeperator();
    expect(component.codeNameSeperator).withContext('-');   
  });
});

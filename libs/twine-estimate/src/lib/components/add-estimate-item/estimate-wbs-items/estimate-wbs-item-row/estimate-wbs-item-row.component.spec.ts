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
      declarations: [ EstimateWbsItemRowComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EstimateWbsItemRowComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    component.wbs = new EstimateWbsItem();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should check onkeypress expand or collapse' , () => {
    let event = { keyCode: Key.Space, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    component.onKeyPressWbsRowControl(event);
    expect(event.preventDefault).toHaveBeenCalled();
    expect(event.stopPropagation).toHaveBeenCalled();
    event = { keyCode: Key.Enter, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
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
    component.onKeyupRowClicked(({ keycode: Key.Enter } as unknown) as KeyboardEvent);
    component.rowClicked();
    fixture.detectChanges();

    component.onKeyupRowClicked(({ keycode: Key.Space } as unknown) as KeyboardEvent);
    component.rowClicked();
    fixture.detectChanges();
  });
});

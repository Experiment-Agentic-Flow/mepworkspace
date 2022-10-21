import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { MatIconModule } from '@angular/material/icon';
import { RouterTestingModule } from '@angular/router/testing';
import { BsComboBoxComponent, TextInputErrorComponent } from '@hcworkspace/ecui/ui-common';
import { ErrorMessagesComponent } from '@hcworkspace/ecui/utils-common';
import { ExpandoRowComponent } from './expando-row.component';

describe(ExpandoRowComponent.name, () => {
  let component: ExpandoRowComponent;
  let fixture: ComponentFixture<ExpandoRowComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule, MatIconModule],
      declarations: [BsComboBoxComponent, TextInputErrorComponent, ErrorMessagesComponent]
    });
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ExpandoRowComponent);
    component = fixture.componentInstance;
    component.id = 'bscb';
    component.rowHeight = '10';
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('set circle Color', () => {
    component.disabled = true;
    expect(component.highlightColor).toEqual('transparent');

    component.disabled = false;
    component.focusing = true;
    expect(component.highlightColor).toEqual('#E2E2E7');
  });

  it('check Row Height Specified', () => {
    expect(() => component.checkRowHeightSpecified(undefined)).toThrowError("Attribute 'rowHeight' is required");
  });

  it('on button Click, toggle row ', () => {
    component.disabled = true;
    component.buttonClicked();

    component.isExpanded = true;
    component.disabled = false;
    component.buttonClicked();
    expect(component.isExpanded).toBeFalsy();
  });

  it('should Hide Expand and Collapse icon', () => {
    spyOn(component, 'getMaxScrollHeightOfChildren').and.returnValue(90 as any);

    component.maxHeight = '50px';
    component.shouldHideExpandCollapse();

    component.maxHeight = '100px';
    component.shouldHideExpandCollapse();

    expect(component.maxHeight).toEqual('auto');
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});

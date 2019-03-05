import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PicklistComponent } from './picklist.component';
import { DevExtremeModule } from 'devextreme-angular';
import { Input, Component } from '@angular/core';

@Component({ selector: 'mep-picklist-update', template: '' })
class MepMangePicklistUpdateDoubleComponent {
  @Input() system;
  @Input() allpicklists;

}
@Component({ selector: 'mep-picklist-part', template: '' })
class MepMangePicklistPartDoubleComponent {
  @Input() selectedPicklist;
  @Input() system;
  @Input() manufacturers;
  @Input() allpicklists;
}
@Component({ selector: 'mep-colorselector', template: '' })
class MepColorSelectortDoubleComponent {
  @Input() systemColor;
 
}

describe('PicklistComponent', () => {
  let component: PicklistComponent;
  let fixture: ComponentFixture<PicklistComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [
        DevExtremeModule
      ],
      declarations: [ PicklistComponent, MepMangePicklistUpdateDoubleComponent, 
        MepMangePicklistPartDoubleComponent, MepColorSelectortDoubleComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PicklistComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { PicklistPartComponent as PicklistPartComponent } from './picklist-part.component';
import { Input, Component } from '@angular/core';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';

@Component({ selector: 'mep-manage-picklist', template: '' })
class MepManagePicklistsDoubleComponent {
  @Input() system;
  @Input() allpicklists;
 
}
  

@Component({ selector: 'mep-manage-parts', template: '' })
class MepManagePartsDoubleComponent {
  @Input() selectedPicklist;
  @Input() system;
  @Input() manufacturers;
  @Input() allpicklists;
}
  

describe('PicklistPartsComponent', () => {
  let component: PicklistPartComponent;
  let fixture: ComponentFixture<PicklistPartComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [
        DevextremeTestDoublesModule
      ],
      declarations: [ PicklistPartComponent, MepManagePicklistsDoubleComponent, MepManagePartsDoubleComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PicklistPartComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show managed parts on picklist emit', () => {
    spyOn( component.selectedPicklistEmit, 'emit');
    component.onSelectedPicklistEmit(null);
    fixture.detectChanges();
    expect(component.selectedPicklistEmit.emit).toHaveBeenCalled();
  });

  it('should emit on back button clicked', () => {
    spyOn( component.backButtonClicked, 'emit');
    component.onBackButtonClicked(null);
    fixture.detectChanges();
    expect(component.backButtonClicked.emit).toHaveBeenCalled();
  });

});


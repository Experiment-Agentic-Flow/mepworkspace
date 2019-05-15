import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { PicklistComponent } from './picklist.component';
import { Input, Component } from '@angular/core';
import { PickListViewModel, ContextSetting } from '@hcworkspace/persist';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';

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
        DevextremeTestDoublesModule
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

  it('should emit on picklist visible', () => {
    spyOn( component.picklistPartShown, 'emit');
    component.onPicklistUpdateVisible(null);
    fixture.detectChanges();
    expect(component.picklistPartShown.emit).toHaveBeenCalled();
  });

  it('should set visible on create system', () => {
    component.onCreateSystem();
    fixture.detectChanges();
    expect(component.isPopupVisible).toBeTruthy();
  });

  it('should emit on discard wip', () => {
    spyOn( component.discardDirtyPicklists, 'emit');
    component.onDiscarWIP();
    fixture.detectChanges();
    expect(component.discardDirtyPicklists.emit).toHaveBeenCalled();
  });

  it('should emit name unique', () => {
    spyOn( component.beforeSavingPicklist, 'emit');
    component.onPicklistNameUniqueEmit({});
    fixture.detectChanges();
    expect(component.beforeSavingPicklist.emit).toHaveBeenCalled();
  });

  it('should emit part unique', () => {
    spyOn( component.beforeSavingPart, 'emit');
    component.onBDPartUniqueEmit({});
    fixture.detectChanges();
    expect(component.beforeSavingPart.emit).toHaveBeenCalled();
  });

  it('should emit delete system', () => {
    spyOn( component.deleteSystemSelected, 'emit');
    component.onDeleteSystemSelected({});
    fixture.detectChanges();
    expect(component.deleteSystemSelected.emit).toHaveBeenCalled();
  });

  it('should emit select picklist', () => {
    spyOn( component.selectedPicklistEmit, 'emit');
    component.onSelectedPicklistEmit({});
    fixture.detectChanges();
    expect(component.selectedPicklistEmit.emit).toHaveBeenCalled();
  });


  it ('should emit on publish nud', () => {
    const foo = { id: 'id',
      context: ContextSetting.Seed,
      name: '',
      used: false,
      imageBase64: '',
      estimateId: '',
      tid: '',
      parts: null,
      systems: ['abc'],
      createdDate: null,
      modifiedDate: null,
      jobItem: false,
    }
    component.allpicklists = new Array<PickListViewModel>();
    component.allpicklists.push(foo);

    spyOn( component.publishPicklists, 'emit');
    component.onPublishNUD();

    fixture.detectChanges();
    expect(component.publishPicklists.emit).toHaveBeenCalled();
  })

  it ('should emit on form submit', () => {
    component.newSystemForm = <any>{ instance: { resetValues() {}, validate() {return {isValid:true}} } };
    spyOn( component.saveSystems, 'emit');
    component.onFormSubmit(null);
    fixture.detectChanges();
    expect(component.saveSystems.emit).toHaveBeenCalled();
  });

  it ('should emit on form submit', () => {

    const test = {
      itemData: 'data',
      itemElement: {
        style: {
          border: '',
          borderColor: '',
          marginBottom: '',
        },
        parentElement: {
          style: {
            marginBottom: '',
            marginTop: ''
          }
        }
      }
    }
  
    const result = component.onItemRendered(test);
    fixture.detectChanges();
    expect (result).toEqual('data');
  });

  it('cancel sets visible false', () => {
    component.isPopupVisible = true;
    component.newSystemForm = <any>{ instance: { resetValues() {}, validate() {return {isValid:true}} } };
    component.onCancel({});
    fixture.detectChanges();
    expect(component.isPopupVisible).toBe(false);
  });

  it('back button click sets update visible true', () => {
    component.onBackButtonClicked({});
    fixture.detectChanges();
    expect(component.picklistUpdateVisible).toBe(true);
  });

});

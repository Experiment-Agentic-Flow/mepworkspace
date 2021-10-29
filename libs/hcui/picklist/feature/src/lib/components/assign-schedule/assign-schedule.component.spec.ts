import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { AssignScheduleComponent } from './assign-schedule.component';
import { DxDataGridModule } from 'devextreme-angular';
import { of } from 'rxjs';
import { DevextremeTestDoublesModule, DxCheckBoxTestDoubleComponent } from '@hcworkspace/devextreme-test-doubles';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { ScheduleItemsFacade } from '@hcworkspace/schedule-items';
import { PicklistsFacade, PickList } from '@hcworkspace/hcui/picklist/data-access';
import { By } from '@angular/platform-browser';

describe('AssignScheduleComponent', () => {
  let component: AssignScheduleComponent;
  let fixture: ComponentFixture<AssignScheduleComponent>;

  beforeEach(waitForAsync(() => {
    const scheduleItemsFacadeStub = <any>{
      unassignedScheduleItems$: of([]),
      loadUnassignedScheduleItems() {},
      setSelectedScheduleItems() {},
      SelectedScheduleItems$: of([]),
      resetUnassignedScheduleItems: () => {}
    };

    const picklistsFacadeStub = <any>{
      creating$: of(false)
    };

    TestBed.configureTestingModule({
      providers: [
        { provide: ScheduleItemsFacade, useFactory: () => scheduleItemsFacadeStub },
        { provide: PicklistsFacade, useFactory: () => picklistsFacadeStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }
      ],
      declarations: [AssignScheduleComponent],
      imports: [DxDataGridModule, DevextremeTestDoublesModule, DragDropModule, TranslocoTestingModule]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AssignScheduleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('selectScheduleItemClick', () => {
    it('should select the schedule item to add into system', () => {
      component.unassignedScheduleItems = [<PickList>{ id: '1' }, <PickList>{ id: '2' }];
      component.selectedScheduleItems = [];
      fixture.detectChanges();

      component.selectScheduleItemClick({ event: {} }, <PickList>{ id: '1' });
      fixture.detectChanges();

      const checkBoxes = fixture.debugElement
        .queryAll(By.directive(DxCheckBoxTestDoubleComponent))
        .map(element => element.injector.get(DxCheckBoxTestDoubleComponent));

      expect(checkBoxes.length).toEqual(3);
      expect(checkBoxes[0].value).toBeFalsy();
      expect(checkBoxes[1].value).toBeTruthy();
      expect(checkBoxes[2].value).toBeFalsy();
    });

    it('should check all checkbox when all schedule items selected', () => {
      component.unassignedScheduleItems = [<PickList>{ id: '1' }, <PickList>{ id: '2' }];
      component.selectedScheduleItems = [<PickList>{ id: '1' }];
      fixture.detectChanges();

      component.selectScheduleItemClick({ event: {} }, <PickList>{ id: '2' });
      fixture.detectChanges();

      const checkBoxes = fixture.debugElement
        .queryAll(By.directive(DxCheckBoxTestDoubleComponent))
        .map(element => element.injector.get(DxCheckBoxTestDoubleComponent));

      expect(checkBoxes.length).toEqual(3);
      expect(checkBoxes[0].value).toBeTruthy();
      expect(checkBoxes[1].value).toBeTruthy();
      expect(checkBoxes[2].value).toBeTruthy();
    });

    it('should uncheck already selected schedule item', () => {
      component.unassignedScheduleItems = [<PickList>{ id: '1' }, <PickList>{ id: '2' }];
      component.selectedScheduleItems = [<PickList>{ id: '1' }, <PickList>{ id: '2' }];
      fixture.detectChanges();

      component.selectScheduleItemClick({ event: {} }, <PickList>{ id: '2' });
      fixture.detectChanges();

      const checkBoxes = fixture.debugElement
        .queryAll(By.directive(DxCheckBoxTestDoubleComponent))
        .map(element => element.injector.get(DxCheckBoxTestDoubleComponent));

      expect(checkBoxes.length).toEqual(3);
      expect(checkBoxes[0].value).toBeFalsy();
      expect(checkBoxes[1].value).toBeTruthy();
      expect(checkBoxes[2].value).toBeFalsy();
    });

    it('should not check or uncheck when unknown event', () => {
      component.unassignedScheduleItems = [<PickList>{ id: '1' }, <PickList>{ id: '2' }];
      component.selectedScheduleItems = [<PickList>{ id: '1' }, <PickList>{ id: '2' }];
      fixture.detectChanges();

      component.selectScheduleItemClick({}, <PickList>{ id: '2' });
      fixture.detectChanges();

      const checkBoxes = fixture.debugElement
        .queryAll(By.directive(DxCheckBoxTestDoubleComponent))
        .map(element => element.injector.get(DxCheckBoxTestDoubleComponent));

      expect(checkBoxes.length).toEqual(3);
      expect(checkBoxes[0].value).toBeTruthy();
      expect(checkBoxes[1].value).toBeTruthy();
      expect(checkBoxes[2].value).toBeTruthy();
    });
  });

  describe('toggleSelectAll', () => {
    it('should select all schedule items to add into system', () => {
      component.unassignedScheduleItems = [<PickList>{ id: '1' }, <PickList>{ id: '2' }];
      component.selectedScheduleItems = [<PickList>{ id: '1' }];
      fixture.detectChanges();

      component.toggleSelectAll({ event: {} });
      fixture.detectChanges();

      const checkBoxes = fixture.debugElement
        .queryAll(By.directive(DxCheckBoxTestDoubleComponent))
        .map(element => element.injector.get(DxCheckBoxTestDoubleComponent));

      expect(component.selectedScheduleItems.length).toEqual(2);
      expect(component.selectedScheduleItems).toEqual([<PickList>{ id: '1' }, <PickList>{ id: '2' }]);
      expect(checkBoxes.length).toEqual(3);
      expect(checkBoxes.every(checkBox => checkBox.value)).toBeTruthy();
    });

    it('should unselect all schedule items its been already selected', () => {
      component.unassignedScheduleItems = [<PickList>{ id: '1' }, <PickList>{ id: '2' }];
      component.selectedScheduleItems = [<PickList>{ id: '1' }, <PickList>{ id: '2' }];
      fixture.detectChanges();

      component.toggleSelectAll({ event: {} });
      fixture.detectChanges();

      const checkBoxes = fixture.debugElement
        .queryAll(By.directive(DxCheckBoxTestDoubleComponent))
        .map(element => element.injector.get(DxCheckBoxTestDoubleComponent));

      expect(component.selectedScheduleItems.length).toEqual(0);
      expect(component.selectedScheduleItems).toEqual([]);
      expect(checkBoxes.length).toEqual(3);
      expect(checkBoxes.every(checkBox => !checkBox.value)).toBeTruthy();
    });

    it('should not check all or uncheck all when unknown event', () => {
      component.unassignedScheduleItems = [<PickList>{ id: '1' }, <PickList>{ id: '2' }];
      component.selectedScheduleItems = [<PickList>{ id: '1' }];
      fixture.detectChanges();

      component.toggleSelectAll({});
      fixture.detectChanges();

      const checkBoxes = fixture.debugElement
        .queryAll(By.directive(DxCheckBoxTestDoubleComponent))
        .map(element => element.injector.get(DxCheckBoxTestDoubleComponent));

      expect(checkBoxes.length).toEqual(3);
      expect(checkBoxes[0].value).toBeFalsy();
      expect(checkBoxes[1].value).toBeTruthy();
      expect(checkBoxes[2].value).toBeFalsy();
    });
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MappingStepStatus } from '@hcworkspace/building-materials/file-processing/model';
import { MappingStepComponent } from './mapping-step.component';

describe('MappingStepComponent', () => {
  let component: MappingStepComponent;
  let fixture: ComponentFixture<MappingStepComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MappingStepComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(MappingStepComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('getStatus()', () => {
    it('returns Unmapped when targetFields is empty and ignored is false', () => {
      const result = component.getStatus({ ignored: false, targetFields: [] });

      expect(result).toBe(MappingStepStatus.Unmapped);
    });

    it('returns Mapped when targetFields has values and ignored is false', () => {
      const result = component.getStatus({ ignored: false, targetFields: ['TargetField1'] });

      expect(result).toBe(MappingStepStatus.Mapped);
    });

    it('returns Ignored when ignored is true regardless of targetFields', () => {
      const result = component.getStatus({ ignored: true, targetFields: ['TargetField1'] });

      expect(result).toBe(MappingStepStatus.Ignored);
    });

    it('returns Ignored when targetFields includes the IGNORE_FIELD value', () => {
      const result = component.getStatus({ ignored: false, targetFields: [component.IGNORE_FIELD] });

      expect(result).toBe(MappingStepStatus.Ignored);
    });

    it('returns Ignored when both ignored is true and targetFields contains IGNORE_FIELD', () => {
      const result = component.getStatus({ ignored: true, targetFields: [component.IGNORE_FIELD] });

      expect(result).toBe(MappingStepStatus.Ignored);
    });

    it('returns Unmapped when targetFields is undefined', () => {
      const result = component.getStatus({ ignored: false, targetFields: undefined as any });

      expect(result).toBe(MappingStepStatus.Unmapped);
    });
  });

  describe('removeTag()', () => {
    it('removes the specified tag from targetFields', () => {
      const rowData = { targetFields: ['TagA', 'TagB', 'TagC'] };
      const event = { stopPropagation: jest.fn() } as unknown as MouseEvent;

      component.removeTag(rowData, 'TagB', event);

      expect(rowData.targetFields).toEqual(['TagA', 'TagC']);
    });

    it('calls stopPropagation on the event', () => {
      const rowData = { targetFields: ['TagA'] };
      const event = { stopPropagation: jest.fn() } as unknown as MouseEvent;

      component.removeTag(rowData, 'TagA', event);

      expect(event.stopPropagation).toHaveBeenCalled();
    });

    it('leaves targetFields unchanged when the tag does not exist', () => {
      const rowData = { targetFields: ['TagA', 'TagB'] };
      const event = { stopPropagation: jest.fn() } as unknown as MouseEvent;

      component.removeTag(rowData, 'TagC', event);

      expect(rowData.targetFields).toEqual(['TagA', 'TagB']);
    });

    it('results in an empty array when the only tag is removed', () => {
      const rowData = { targetFields: ['TagA'] };
      const event = { stopPropagation: jest.fn() } as unknown as MouseEvent;

      component.removeTag(rowData, 'TagA', event);

      expect(rowData.targetFields).toEqual([]);
    });
  });

  describe('onTargetFieldsChanged()', () => {
    it('updates targetFields of the row at the given index', () => {
      const newFields = ['FieldX', 'FieldY'];

      component.onTargetFieldsChanged(0, newFields);

      expect(component.gridStore[0].targetFields).toEqual(newFields);
    });

    it('does not affect other rows when updating one row', () => {
      const originalRow1Fields = component.gridStore[1].targetFields.slice();

      component.onTargetFieldsChanged(0, ['OnlyForRow0']);

      expect(component.gridStore[1].targetFields).toEqual(originalRow1Fields);
    });

    it('replaces targetFields with an empty array', () => {
      component.onTargetFieldsChanged(1, []);

      expect(component.gridStore[1].targetFields).toEqual([]);
    });
  });
});

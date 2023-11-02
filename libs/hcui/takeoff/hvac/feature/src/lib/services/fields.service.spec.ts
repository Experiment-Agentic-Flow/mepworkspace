import { TestBed } from '@angular/core/testing';
import { FieldsService } from './fields.service';

describe('FieldsService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        FieldsService,
      ],
    });
  });

  describe('getFields', () => {
    it('should return the fields data', () => {
        const fieldsService = TestBed.inject(FieldsService);
        const fields = fieldsService.getFields();

        fields.forEach(fields => {
            fields.fieldGroup.forEach(field => {
                expect(field.props).toEqual({
                    min: field.props.min,
                    max: field.props.max,
                    required: field.props.required,
                    id: field.key,
                    label: field.key.toString().toUpperCase(),
                    maxIntegerDigits: 5,
                    numberFormat: '#,##0.##',
                    width: "82px",
                    height: "32px",
                    inline: true
                });
            });
        });
    });
  });
});

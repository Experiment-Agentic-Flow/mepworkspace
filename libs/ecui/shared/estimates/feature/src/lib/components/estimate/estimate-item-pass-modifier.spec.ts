import { EstimateItemPassModifier } from './estimate-item-pass-modifier';
import { EstimateItem } from '../../data/estimate-item';
import { Pass, PassType, PassValue } from '../../data/pass';
import { ChangeMethod } from '@hcworkspace/ecui/utils-common-model';
import { UnitRepository } from '@hcworkspace/ecui/shared/units/data-access';
import { ViewState } from '@hcworkspace/ecui/ui-common';
import { Estimate } from '../../data/estimate';

const createUnitRepository = (converter?: (value: number, fromUnit?: string, toUnit?: string) => any) => {
  return {
    doUnitConversion: (value: number, fromUnit?: string, toUnit?: string) => {
      if (converter) {
        return converter(value, fromUnit, toUnit);
      }
      return value;
    },
  } as unknown as UnitRepository;
};

const createViewState = (applyFn?: (ei: any, trackableChange: any, _?: any, __?: any) => void) => {
  return {
    applyUserTrackableChange: applyFn ?? (() => {}),
  } as unknown as ViewState;
};

const createEstimateItem = (overrides?: Partial<EstimateItem> & Record<string, any>) => {
  const estimate = new Estimate('1', 'estimateName');
  const estimateItem = new EstimateItem(estimate, 'id1');

  estimateItem.passesByNumber = {};
  estimateItem.takeoffUnit = 'm';
  estimateItem.takeoffQuantity = 0;

  if (overrides) {
    Object.assign(estimateItem, overrides);
  }

  return estimateItem;
};

const createPass = (passNumber = 1, unit = 'm', value = 2, annotationId?: string) => {
  const pass: Pass = {
    passNumber,
    formulaId: 'dummyId',
    type: PassType.Add,
    remark: '',
    values: [],
    result: { name: '', unit, value },
  };

  if (annotationId) {
    pass.values.push({ name: '', unit, value, annotationId });
  }

  return pass;
};

let defaultEstimateItem: EstimateItem;
let defaultUnitRepository: UnitRepository;
let defaultViewState: ViewState;
let modifier: EstimateItemPassModifier;

describe('EstimateItemPassModifier', () => {
  beforeEach(() => {
    defaultEstimateItem = createEstimateItem();
    defaultUnitRepository = createUnitRepository();
    defaultViewState = createViewState();

    modifier = new EstimateItemPassModifier();
  });

  describe('replaceItemTakeoffQty', () => {
    it('should return PASS_NOT_FOUND when the pass to replace does not exist', () => {
      const result = modifier.replaceItemTakeoffQty(
        defaultEstimateItem,
        1,
        'm',
        [] as PassValue[],
        'replacement-remark',
        42, // passNumberReplaced which does not exist in passesByNumber
        defaultUnitRepository,
        defaultViewState,
        { components: [] }
      );

      expect(result.failureReason).toBe('PASS_NOT_FOUND');
    });

    it('should replace an existing pass, update takeoffQuantity and passesByNumber on success', () => {
      const existingPassKey = 'passNumber_1';
      const estimateItem = createEstimateItem({
        passesByNumber: { [existingPassKey]: createPass(1, 'm', 2) },
        takeoffQuantity: 2,
      });

      const result = modifier.replaceItemTakeoffQty(
        estimateItem,
        5,
        'm',
        [] as PassValue[],
        'replacement-remark',
        1,
        defaultUnitRepository,
        defaultViewState,
        { components: [] }
      );

      expect(result.failureReason).toBeUndefined();
      expect(estimateItem.takeoffQuantity).toBe(5);
      expect(estimateItem.passesByNumber[existingPassKey]).toEqual(
        expect.objectContaining({
          passNumber: 1,
          remark: 'replacement-remark',
          result: expect.objectContaining({ value: 5, unit: 'm' }),
        })
      );
      expect(result.annotationsBefore).toEqual([]);
      expect(result.annotationsAfter).toEqual([]);
    });

    it('should return CONVERSION_ERROR when unit conversion fails during replacement', () => {
      const estimateItem = createEstimateItem({
        passesByNumber: { ['passNumber_1']: createPass(1, 'm', 2) },
        takeoffUnit: 'ft',
        takeoffQuantity: 6,
      });

      const unitRepository = createUnitRepository(() => undefined);

      const result = modifier.replaceItemTakeoffQty(
        estimateItem,
        5,
        'm',
        [] as PassValue[],
        'replacement-remark',
        1,
        unitRepository,
        defaultViewState,
        { components: [] }
      );

      expect(result.failureReason).toBe('CONVERSION_ERROR');
    });

    it('should replace an existing pass where the item doesnt have takeoff unit and quantity, update takeoffQuantity and passesByNumber on success', () => {
      const existingPassKey = 'passNumber_1';
      const estimateItem = createEstimateItem({ passesByNumber: { [existingPassKey]: createPass(1, 'm', 2) } });
      estimateItem.takeoffUnit = undefined;
      estimateItem.takeoffQuantity = undefined;

      const result = modifier.replaceItemTakeoffQty(
        estimateItem,
        5,
        'm',
        [] as PassValue[],
        'replacement-remark',
        1,
        defaultUnitRepository,
        defaultViewState,
        { components: [] }
      );

      expect(result.failureReason).toBeUndefined();
      expect(estimateItem.takeoffQuantity).toBe(5);
      expect(estimateItem.passesByNumber[existingPassKey]).toEqual(
        expect.objectContaining({
          passNumber: 1,
          remark: 'replacement-remark',
          result: expect.objectContaining({ value: 5, unit: 'm' }),
        })
      );
      expect(result.annotationsBefore).toEqual([]);
      expect(result.annotationsAfter).toEqual([]);
    });

    it('should set takeoffId when annotations are linked and takeoffId is missing', () => {
      const passWithAnnotation = createPass(1, 'm', 2, 'a1');
      const estimateItem = createEstimateItem({
        passesByNumber: { ['passNumber_1']: passWithAnnotation },
        takeoffQuantity: 2,
        takeoffId: undefined,
      });

      const result = modifier.replaceItemTakeoffQty(
        estimateItem,
        8,
        'm',
        [{ annotationId: 'a1-new' }] as PassValue[],
        'replacement-remark',
        1,
        defaultUnitRepository,
        defaultViewState,
        { components: [] }
      );

      expect(result.failureReason).toBeUndefined();
      expect(estimateItem.takeoffId).toBeDefined();
      expect(estimateItem.takeoffId).not.toBe('');
      expect(result.annotationsBefore).toEqual(['a1']);
      expect(result.annotationsAfter).toEqual(['a1-new']);
    });

    it('should call viewState.applyUserTrackableChange with ReplacePass and include from/to pass values', () => {
      const estimateItem = createEstimateItem({
        passesByNumber: { ['passNumber_1']: createPass(1, 'm', 2) },
        takeoffQuantity: 2,
      });

      let capturedTrackable: any = undefined;
      const viewState = createViewState((ei: any, trackableChange: any) => {
        capturedTrackable = trackableChange;
      });

      const result = modifier.replaceItemTakeoffQty(
        estimateItem,
        10,
        'm',
        [] as PassValue[],
        'replacement-remark',
        1,
        defaultUnitRepository,
        viewState,
        { components: [] }
      );

      expect(result.failureReason).toBeUndefined();
      expect(capturedTrackable).toBeDefined();
      expect(capturedTrackable.changeMethod).toBe(ChangeMethod.ReplacePass);
      expect(capturedTrackable.fromValues).toBeDefined();
      expect(capturedTrackable.toValues).toBeDefined();
      expect(capturedTrackable.fromValues['passesByNumber']).toEqual(
        expect.objectContaining({
          passNumber_1: expect.objectContaining({
            passNumber: 1,
            formulaId: 'dummyId',
            type: 'add',
            remark: '',
            values: expect.any(Array),
            result: expect.objectContaining({ name: '', unit: 'm', value: 2 }),
          }),
        })
      );
      expect(capturedTrackable.toValues['passesByNumber']).toEqual(
        expect.objectContaining({
          passNumber_1: expect.objectContaining({
            passNumber: 1,
            type: 'add',
            remark: 'replacement-remark',
            values: expect.any(Array),
            result: expect.objectContaining({ unit: 'm', value: 10 }),
          }),
        })
      );
    });

    it('should add a trackable change update if the takeoff quantity is unchanged', () => {
      const estimateItem = createEstimateItem({
        passesByNumber: { ['passNumber_1']: createPass(1, 'm', 2) },
        takeoffQuantity: 2,
      });

      let capturedTrackable: any = undefined;
      const viewState = createViewState((ei: any, trackableChange: any) => {
        capturedTrackable = trackableChange;
      });

      const result = modifier.replaceItemTakeoffQty(
        estimateItem,
        2,
        'm',
        [] as PassValue[],
        'replacement-remark',
        1,
        defaultUnitRepository,
        viewState,
        { components: [] }
      );

      expect(result.failureReason).toBeUndefined();
      expect(capturedTrackable).toBeDefined();
      expect(capturedTrackable.changeMethod).toBe(ChangeMethod.ReplacePass);
      expect(capturedTrackable.fromValues).toBeDefined();
      expect(capturedTrackable.toValues).toBeDefined();
      expect(capturedTrackable.fromValues['takeoffQuantity']).toEqual(2);
      expect(capturedTrackable.toValues['takeoffQuantity']).toEqual(2);
    });
  });

  describe('removeItemTakeoffQty', () => {
    it('should return PASS_NOT_FOUND when the pass to remove does not exist', () => {
      const result = modifier.removeItemTakeoffQty(
        defaultEstimateItem,
        1, // passNumberToRemove which does not exist in passesByNumber
        defaultUnitRepository,
        defaultViewState,
        { components: [] }
      );

      expect(result.failureReason).toBe('PASS_NOT_FOUND');
    });

    it('should remove an existing pass, update takeoffQuantity and passesByNumber on success', () => {
      const existingPassKey = 'passNumber_1';
      const estimateItem = createEstimateItem({
        passesByNumber: { [existingPassKey]: createPass(1, 'm', 2) },
        takeoffQuantity: 2,
      });

      const result = modifier.removeItemTakeoffQty(estimateItem, 1, defaultUnitRepository, defaultViewState, {
        components: [],
      });

      expect(result.failureReason).toBeUndefined();
      expect(estimateItem.passesByNumber[existingPassKey]).toBeUndefined();
      expect(estimateItem.takeoffQuantity).toBe(0);
      expect(result.annotationsBefore).toEqual([]);
      expect(result.annotationsAfter).toEqual([]);
    });

    it('should remove an existing pass when the estimate item doesnt have takeoff unit and quantity', () => {
      const existingPassKey = 'passNumber_1';
      const estimateItem = createEstimateItem({ passesByNumber: { [existingPassKey]: createPass(1, 'm', 2) } });
      estimateItem.takeoffUnit = undefined;
      estimateItem.takeoffQuantity = undefined;

      const result = modifier.removeItemTakeoffQty(estimateItem, 1, defaultUnitRepository, defaultViewState, {
        components: [],
      });

      expect(result.failureReason).toBeUndefined();
      expect(estimateItem.passesByNumber[existingPassKey]).toBeUndefined();
      expect(estimateItem.takeoffQuantity).toBe(0);
      expect(result.annotationsBefore).toEqual([]);
      expect(result.annotationsAfter).toEqual([]);
    });

    it('should return CONVERSION_ERROR when unit conversion fails during removal', () => {
      const estimateItem = createEstimateItem({
        passesByNumber: {
          ['passNumber_1']: createPass(1, 'm', 2),
          ['passNumber_2']: createPass(2, 'm', 3),
        },
        takeoffUnit: 'ft',
        takeoffQuantity: 5,
      });

      const unitRepository = createUnitRepository(() => undefined);

      const result = modifier.removeItemTakeoffQty(estimateItem, 1, unitRepository, defaultViewState, {
        components: [],
      });

      expect(result.failureReason).toBe('CONVERSION_ERROR');
    });

    it('should call viewState.applyUserTrackableChange with RemovePass and include from pass values', () => {
      const estimateItem = createEstimateItem({
        passesByNumber: { ['passNumber_1']: createPass(1, 'm', 2) },
        takeoffQuantity: 2,
      });

      let capturedTrackable: any = undefined;
      const viewState = createViewState((ei: any, trackableChange: any) => {
        capturedTrackable = trackableChange;
      });

      const result = modifier.removeItemTakeoffQty(estimateItem, 1, defaultUnitRepository, viewState, {
        components: [],
      });

      expect(result.failureReason).toBeUndefined();
      expect(capturedTrackable).toBeDefined();
      expect(capturedTrackable.changeMethod).toBe(ChangeMethod.RemovePass);
      expect(capturedTrackable.fromValues).toBeDefined();
      expect(capturedTrackable.fromValues['passesByNumber']).toEqual(
        expect.objectContaining({
          passNumber_1: expect.objectContaining({
            passNumber: 1,
            formulaId: 'dummyId',
            type: 'add',
            remark: '',
            values: expect.any(Array),
            result: expect.objectContaining({ name: '', unit: 'm', value: 2 }),
          }),
        })
      );
      expect(capturedTrackable.toValues['passesByNumber']).toBeUndefined();
      expect(estimateItem.takeoffQuantity).toBe(0);
      expect(result.annotationsBefore).toEqual([]);
      expect(result.annotationsAfter).toEqual([]);
    });
  });

  describe('updateItemTakeoffQty', () => {
    it('should return CONVERSION_ERROR when unit conversion fails during update', () => {
      const estimateItem = createEstimateItem({ takeoffUnit: 'ft', takeoffQuantity: 6 });

      const unitRepository = createUnitRepository(() => undefined);

      const result = modifier.updateItemTakeoffQty(
        estimateItem,
        5,
        'm',
        [] as PassValue[],
        'update-remark',
        'formula-1',
        ChangeMethod.UpdateQuantity,
        unitRepository,
        defaultViewState,
        { components: [] }
      );

      expect(result.failureReason).toBe('CONVERSION_ERROR');
    });

    it('should succeed when a 0 update is passed in, with the unitConversion converting 0 to 0', () => {
      const estimateItem = createEstimateItem({ takeoffUnit: 'ft', takeoffQuantity: 6 });

      const unitRepository = createUnitRepository((input) => input);

      const result = modifier.updateItemTakeoffQty(
        estimateItem,
        0,
        'm',
        [] as PassValue[],
        'update-remark',
        'formula-1',
        ChangeMethod.UpdateQuantity,
        unitRepository,
        defaultViewState,
        { components: [] }
      );

      expect(result.failureReason).toBeFalsy();
      expect(estimateItem.takeoffQuantity).toBe(0);
    });

    it('should return CONVERSION_ERROR when conversion fails inside getTotal after initial conversion', () => {
      const estimateItem = createEstimateItem({ takeoffUnit: 'm', takeoffQuantity: 0 });

      // Converter that succeeds for the initial convertedValue call, but fails when getTotal calls it
      let callCount = 0;
      const unitRepository = createUnitRepository(() => {
        callCount++;
        if (callCount === 1) {
          return 5;
        }
        return undefined;
      });

      const result = modifier.updateItemTakeoffQty(
        estimateItem,
        5,
        'mm',
        [] as PassValue[],
        'update-remark',
        'formula-1',
        ChangeMethod.UpdateQuantity,
        unitRepository,
        defaultViewState,
        { components: [] }
      );

      expect(result.failureReason).toBe('CONVERSION_ERROR');
    });

    it('should add a pass, update takeoffQuantity and passesByNumber on success', () => {
      const estimateItem = createEstimateItem({
        passesByNumber: { ['passNumber_1']: createPass(1, 'm', 2) },
        takeoffQuantity: 2,
      });

      const result = modifier.updateItemTakeoffQty(
        estimateItem,
        5,
        'm',
        [] as PassValue[],
        'update-remark',
        'formula-1',
        ChangeMethod.UpdateQuantity,
        defaultUnitRepository,
        defaultViewState,
        { components: [] }
      );

      expect(result.failureReason).toBeUndefined();
      expect(estimateItem.takeoffQuantity).toBe(5);
      expect(estimateItem.passesByNumber['passNumber_2']).toEqual(
        expect.objectContaining({
          passNumber: 2,
          formulaId: 'formula-1',
          remark: 'update-remark',
          type: PassType.Update,
          result: expect.objectContaining({ value: 5, unit: 'm' }),
        })
      );
      expect(result.annotationsBefore).toEqual([]);
      expect(result.annotationsAfter).toEqual([]);
    });

    it('should add a pass when the estimate item existing takeoff unit and quantity are undefined', () => {
      const estimateItem = createEstimateItem({ passesByNumber: {} });
      estimateItem.takeoffUnit = undefined;
      estimateItem.takeoffQuantity = undefined;

      const result = modifier.updateItemTakeoffQty(
        estimateItem,
        5,
        'm',
        [] as PassValue[],
        'update-remark',
        'formula-1',
        ChangeMethod.AddQuantity,
        defaultUnitRepository,
        defaultViewState,
        { components: [] }
      );

      expect(result.failureReason).toBeUndefined();
      expect(estimateItem.takeoffQuantity).toBe(5);
      expect(estimateItem.passesByNumber['passNumber_1']).toEqual(
        expect.objectContaining({
          passNumber: 1,
          formulaId: 'formula-1',
          remark: 'update-remark',
          type: PassType.Add,
          result: expect.objectContaining({ value: 5, unit: 'm' }),
        })
      );
      expect(result.annotationsBefore).toEqual([]);
      expect(result.annotationsAfter).toEqual([]);
    });

    it('should set takeoffId when annotations are present and takeoffId is missing', () => {
      const estimateItem = createEstimateItem({ passesByNumber: {}, takeoffQuantity: 0, takeoffId: undefined });

      const result = modifier.updateItemTakeoffQty(
        estimateItem,
        7,
        'm',
        [{ annotationId: 'a1' }] as PassValue[],
        'update-remark',
        'formula-2',
        ChangeMethod.UpdateQuantity,
        defaultUnitRepository,
        defaultViewState,
        { components: [] }
      );

      expect(result.failureReason).toBeUndefined();
      expect(estimateItem.takeoffId).toBeDefined();
      expect(estimateItem.takeoffId).not.toBe('');
      expect(result.annotationsBefore).toEqual([]);
      expect(result.annotationsAfter).toEqual(['a1']);
    });

    it('should call viewState.applyUserTrackableChange with provided changeMethod and include to pass values', () => {
      const estimateItem = createEstimateItem({
        passesByNumber: { ['passNumber_1']: createPass(1, 'm', 20) },
        takeoffQuantity: 20,
      });

      let capturedTrackable: any = undefined;
      const viewState = createViewState((ei: any, trackableChange: any) => {
        capturedTrackable = trackableChange;
      });

      const result = modifier.updateItemTakeoffQty(
        estimateItem,
        12,
        'm',
        [] as PassValue[],
        'update-remark',
        'formula-3',
        ChangeMethod.SubtractQuantity,
        defaultUnitRepository,
        viewState,
        { components: [] }
      );

      expect(result.failureReason).toBeUndefined();
      expect(capturedTrackable).toBeDefined();
      expect(capturedTrackable.changeMethod).toBe(ChangeMethod.SubtractQuantity);
      expect(capturedTrackable.toValues).toBeDefined();
      expect(capturedTrackable.fromValues['passesByNumber']).toBeUndefined();
      // passNumber_1 is not part of the toValues since it remains unchanged
      expect(capturedTrackable.toValues['passesByNumber']).toEqual(
        expect.objectContaining({
          passNumber_2: expect.objectContaining({
            passNumber: 2,
            type: PassType.Subtract,
            formulaId: 'formula-3',
            remark: 'update-remark',
            values: expect.any(Array),
            result: expect.objectContaining({ unit: 'm', value: 12 }),
          }),
        })
      );
    });
  });

  describe('getLinkedAnnotationsFromPasses', () => {
    it('should return empty array when no passes or no annotations', () => {
      const estimateItem = createEstimateItem();
      const result = EstimateItemPassModifier.getLinkedAnnotationsFromPasses(estimateItem);
      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBe(0);
    });

    it('should return unique annotation ids referenced by pass values', () => {
      const pass1 = createPass(1, 'm', 2, 'a1');
      const pass2 = createPass(2, 'm', 3, 'a2');
      // duplicate annotation in another value
      pass2.values.push({ name: '', unit: 'm', value: 1, annotationId: 'a1' });

      const estimateItem = createEstimateItem({ passesByNumber: { ['passNumber_1']: pass1, ['passNumber_2']: pass2 } });

      const result = EstimateItemPassModifier.getLinkedAnnotationsFromPasses(estimateItem);
      // should contain unique a1 and a2
      expect(result.sort()).toEqual(['a1', 'a2'].sort());
    });
  });
});

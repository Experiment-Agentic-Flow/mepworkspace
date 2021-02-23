import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ANNOTATIONS_FEATURE_KEY, AnnotationsState } from './annotations.reducer';

const getAnnotationsState = createFeatureSelector<AnnotationsState>(ANNOTATIONS_FEATURE_KEY);

const getAnnotationsTemplate = createSelector(
  getAnnotationsState,
  (state: AnnotationsState) => state.annotationsTemplate
);

export const getCurrentLineItemQuantity = createSelector(getAnnotationsState,(state) => {
  const isLengthBased = state.currentAnnotation?.annotations?.find(x => x.length > 0 && x.type ==='line');
  return isLengthBased
      ? state.currentAnnotation?.annotations?.filter(x => x.length > 0 && x.type ==='line').reduce((totalLength, annotation) =>  totalLength + annotation.length, 0)
      : state.currentAnnotation?.annotations?.length;

  /* Need access to have a measure-type of the selected estimate line item */
  /* As the measure-type is not available, I am using the annotations[] to see if I have any annotation in that array that is a 'Line' with a'Length' > 0.
  *  Since when you click the first 'dot' to begin drawing the line (the quantity is set to '1.0' because at that point in time technically a line shape isn't drawn yet
  * and the above logic thinks that its a count-based item. So the quantity is reported incorrectly the first time only.
  * */

});

export const annotationsQuery = {
  getAnnotationsTemplate,
  getCurrentLineItemQuantity
};

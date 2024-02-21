/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { GlobalConstants } from '../constants/global-constants';
import { Annotation, TagsState } from './annotation-settings';

describe('annotation-settings', () => {
  it('should return annotation for Size tag', () => {
   const result = new Annotation(GlobalConstants.SIZE_ANNOTATION_NAME);
   expect(result.annotationName).toEqual(GlobalConstants.SIZE_ANNOTATION_NAME);
  });

    it('should return annotation for Elevation tag', () => {
        const result = new Annotation(GlobalConstants.ELEVATION_ANNOTATION_NAME);
        expect(result.annotationName).toEqual(GlobalConstants.ELEVATION_ANNOTATION_NAME);
    });

    it('should return annotation for Item Number tag', () => {
        const result = new Annotation(GlobalConstants.ITEM_NUMBER_ANNOTATION_NAME);
        expect(result.annotationName).toEqual(GlobalConstants.ITEM_NUMBER_ANNOTATION_NAME);
    });

    it('should return annotation for Spool tag', () => {
        const result = new Annotation(GlobalConstants.SPOOL_ANNOTATION_NAME);
        expect(result.annotationName).toEqual(GlobalConstants.SPOOL_ANNOTATION_NAME);
    });

    it('should return annotation for default tag', () => {
        const result = new Annotation('');
        expect(result.annotationName).toEqual('');
    });

    it('should return tagState', () => {
        const result = new TagsState();
        expect(result).toBeTruthy();
    });

});
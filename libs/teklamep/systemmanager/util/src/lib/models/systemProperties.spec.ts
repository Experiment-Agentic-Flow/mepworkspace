/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { SystemProperties } from "./systemProperties"

 describe('System Properties',()=> {
    const properties = new SystemProperties();

    it('getNullableProperties', ()=> {
         expect(properties.getNullableProperties()).toEqual(['systemCode']);
     })
 })
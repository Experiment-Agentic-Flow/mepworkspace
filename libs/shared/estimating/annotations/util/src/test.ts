import 'jest-preset-angular/setup-jest';

jest.mock('lodash/cloneDeep', () => {
  return {
    __esModule: true,
    default: jest.fn().mockImplementation((value) => { 
      // for test code, this should work
      return JSON.parse(JSON.stringify(value));
    }),
  };
});

jest.mock('lodash/sortBy', () => {
  return {
    __esModule: true,
    default: jest.fn().mockImplementation((items: [], props: string[] | string) => {
      // this is a close-enough implementation of lodash sortBy for testing.

      // sanity check
      if ( ! items || ! props) {
        return [];
      }
  
      if ( ! Array.isArray(props)) {
        items.sort((a,b) => (a[props] < b[props] ? -1 : (a[props]  > b[props] ? 1 : 0)));
      } else {
        items.sort((a,b) => {
          let cmp = 0;
          for (let ix = 0; ix < props.length; ++ix) {
            const prop = props[ix];
            const aprop = a[prop];
            const bprop = b[prop];

            cmp = (aprop == bprop) ? 0 : (aprop < bprop ? -1 : 1);

            if (cmp != 0)
              break;
          }

          return cmp;
        });
      }

      return items;
    })
  }
});

jest.mock('lodash/groupBy', () => {
  return {
    __esModule: true,
    default: jest.fn().mockImplementation((items, iterator: string | ((arg) => any)) => {
      // this is a close-enough implementation of lodash groupBy for testing.
      let resultObject = {};
      items.forEach(item => { 
        let iteratorResult = typeof iterator === 'function' ? iterator(item) : item[iterator];
        if (iteratorResult) {
          let key = iteratorResult.toString();
          if (resultObject[key])
            resultObject[key].push(item); 
          else
            resultObject[key] = [item];
          }
      });
      return resultObject;
    }),
  };
});



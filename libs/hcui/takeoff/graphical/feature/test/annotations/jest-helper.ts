// export default class JestHelper {
//     static spyOnAllFunctions(service: any) {
//       const methods = Object.getOwnPropertyNames(Object.getPrototypeOf(service));
  
//       methods.forEach((method) => {
//         if (typeof service[method] === 'function') {
//           jest.spyOn(service, method);
//         }
//       });
//     }
//   }
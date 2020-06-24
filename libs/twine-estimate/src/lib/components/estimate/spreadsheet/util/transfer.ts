// import { TwineException } from '../services/TwineException';

// // just some temp code to some jsonable stuff
// export class Transfer {
//     static jsonAble(item: object, skip: string[] | undefined = undefined): object {
//       let temp: object = {};

//       Object.keys(item).forEach(k => {
//         if (skip == undefined || skip.indexOf(k) < 0) {
//             let value = item[k];
//             let type = typeof value;

//             if (type === "string" || type === "number" || type === "boolean") {
//                 temp[k] = value;
//             } else {
//                 TwineException.logException("jsonAble includes non-primitive");
//             }

//         }
//     });

//     return temp;
//   }
// }
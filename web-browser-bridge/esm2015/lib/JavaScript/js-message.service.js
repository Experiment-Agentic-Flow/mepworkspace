/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */
import { Injectable } from '@angular/core';
import * as i0 from "@angular/core";
export class JsMessageService {
    constructor() { }
    /**
     * @internal
     * Registers provided controller to the Browser object, so it can be acced by .NET
     * @param controller the controller to register.
     */
    registerController(controller) {
        this.controller = controller;
        const methodNames = Object.getOwnPropertyNames(Object.getPrototypeOf(controller));
        this.methods = new Map();
        methodNames.forEach(method => this.methods.set(method.toUpperCase(), method));
    }
    /**
     * @internal
     */
    handleRequest(request) {
        const upperCaseMethod = request.method.toUpperCase();
        const methodName = this.methods.get(upperCaseMethod);
        // Check the method name
        if (methodName == null) {
            // exception => JsonException
            const exception = { data: undefined, code: -32601, message: 'Method: \'' + request.method + '\' doesn\'t exist in Angular!' };
            console.error(exception);
            throw new EvalError(JSON.stringify(exception));
        }
        // Check the number of parameters
        const controllerParamCount = this.controller[methodName].length;
        const requestParamCount = request.params.length;
        if (controllerParamCount !== requestParamCount) {
            // exception => JsonException
            const exception = {
                data: undefined,
                code: -32602,
                message: 'Number of parameters don\'t match! ' + controllerParamCount + ' params found in Angular and ' + requestParamCount + ' params found in the request.'
            };
            console.error(exception);
            throw new EvalError(JSON.stringify(exception));
        }
        const result = this.controller[methodName](...request.params);
        return result;
    }
}
JsMessageService.ɵprov = i0.ɵɵdefineInjectable({ factory: function JsMessageService_Factory() { return new JsMessageService(); }, token: JsMessageService, providedIn: "root" });
JsMessageService.decorators = [
    { type: Injectable, args: [{
                providedIn: 'root'
            },] }
];
JsMessageService.ctorParameters = () => [];
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoianMtbWVzc2FnZS5zZXJ2aWNlLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vLi4vLi4vbGlicy93ZWItYnJvd3Nlci1icmlkZ2Uvc3JjL2xpYi9KYXZhU2NyaXB0L2pzLW1lc3NhZ2Uuc2VydmljZS50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiQUFBQTs7R0FFRztBQUVILE9BQU8sRUFBRSxVQUFVLEVBQUUsTUFBTSxlQUFlLENBQUM7O0FBTzNDLE1BQU0sT0FBTyxnQkFBZ0I7SUFFM0IsZ0JBQWdCLENBQUM7SUFLakI7Ozs7T0FJRztJQUNJLGtCQUFrQixDQUFDLFVBQWU7UUFDdkMsSUFBSSxDQUFDLFVBQVUsR0FBRyxVQUFVLENBQUM7UUFDN0IsTUFBTSxXQUFXLEdBQUcsTUFBTSxDQUFDLG1CQUFtQixDQUFDLE1BQU0sQ0FBQyxjQUFjLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQztRQUNsRixJQUFJLENBQUMsT0FBTyxHQUFHLElBQUksR0FBRyxFQUFrQixDQUFDO1FBQ3pDLFdBQVcsQ0FBQyxPQUFPLENBQUMsTUFBTSxDQUFDLEVBQUUsQ0FBQyxJQUFJLENBQUMsT0FBTyxDQUFDLEdBQUcsQ0FBQyxNQUFNLENBQUMsV0FBVyxFQUFFLEVBQUUsTUFBTSxDQUFDLENBQUMsQ0FBQztJQUNoRixDQUFDO0lBRUQ7O09BRUc7SUFDSSxhQUFhLENBQUMsT0FBb0I7UUFDdkMsTUFBTSxlQUFlLEdBQVcsT0FBTyxDQUFDLE1BQU0sQ0FBQyxXQUFXLEVBQUUsQ0FBQztRQUM3RCxNQUFNLFVBQVUsR0FBVyxJQUFJLENBQUMsT0FBTyxDQUFDLEdBQUcsQ0FBQyxlQUFlLENBQUMsQ0FBQztRQUU3RCx3QkFBd0I7UUFDeEIsSUFBSSxVQUFVLElBQUksSUFBSSxFQUFFO1lBQ3JCLDZCQUE2QjtZQUM3QixNQUFNLFNBQVMsR0FBa0IsRUFBQyxJQUFJLEVBQUUsU0FBUyxFQUFFLElBQUksRUFBRSxDQUFDLEtBQUssRUFBRSxPQUFPLEVBQUUsWUFBWSxHQUFHLE9BQU8sQ0FBQyxNQUFNLEdBQUcsK0JBQStCLEVBQUMsQ0FBQztZQUMzSSxPQUFPLENBQUMsS0FBSyxDQUFDLFNBQVMsQ0FBQyxDQUFDO1lBQ3pCLE1BQU0sSUFBSSxTQUFTLENBQUMsSUFBSSxDQUFDLFNBQVMsQ0FBQyxTQUFTLENBQUMsQ0FBQyxDQUFDO1NBQ2pEO1FBRUQsaUNBQWlDO1FBQ2pDLE1BQU0sb0JBQW9CLEdBQUcsSUFBSSxDQUFDLFVBQVUsQ0FBQyxVQUFVLENBQUMsQ0FBQyxNQUFNLENBQUM7UUFDaEUsTUFBTSxpQkFBaUIsR0FBRyxPQUFPLENBQUMsTUFBTSxDQUFDLE1BQU0sQ0FBQztRQUNoRCxJQUFJLG9CQUFvQixLQUFLLGlCQUFpQixFQUFFO1lBQzdDLDZCQUE2QjtZQUM3QixNQUFNLFNBQVMsR0FBa0I7Z0JBQy9CLElBQUksRUFBRSxTQUFTO2dCQUNmLElBQUksRUFBRSxDQUFDLEtBQUs7Z0JBQ1osT0FBTyxFQUFFLHFDQUFxQyxHQUFHLG9CQUFvQixHQUFHLCtCQUErQixHQUFHLGlCQUFpQixHQUFHLCtCQUErQjthQUM3SixDQUFDO1lBQ0gsT0FBTyxDQUFDLEtBQUssQ0FBQyxTQUFTLENBQUMsQ0FBQztZQUN6QixNQUFNLElBQUksU0FBUyxDQUFDLElBQUksQ0FBQyxTQUFTLENBQUMsU0FBUyxDQUFDLENBQUMsQ0FBQztTQUNqRDtRQUVELE1BQU0sTUFBTSxHQUFHLElBQUksQ0FBQyxVQUFVLENBQUMsVUFBVSxDQUFDLENBQUMsR0FBRyxPQUFPLENBQUMsTUFBTSxDQUFDLENBQUM7UUFDOUQsT0FBTyxNQUFNLENBQUM7SUFDaEIsQ0FBQzs7OztZQXJERixVQUFVLFNBQUM7Z0JBQ1YsVUFBVSxFQUFFLE1BQU07YUFDbkIiLCJzb3VyY2VzQ29udGVudCI6WyIvKiFcbiAqIENvcHlyaWdodCAoYykgVHJpbWJsZSBJbmMuIEFsbCByaWdodHMgcmVzZXJ2ZWRcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3RhYmxlIH0gZnJvbSAnQGFuZ3VsYXIvY29yZSc7XG5pbXBvcnQgeyBKc29uUmVxdWVzdCB9IGZyb20gJy4vanNvbi1yZXF1ZXN0JztcbmltcG9ydCB7IEpzb25FeGNlcHRpb24gfSBmcm9tICcuL2pzb24tZXhjZXB0aW9uJztcblxuQEluamVjdGFibGUoe1xuICBwcm92aWRlZEluOiAncm9vdCdcbn0pXG5leHBvcnQgY2xhc3MgSnNNZXNzYWdlU2VydmljZSB7XG5cbiAgY29uc3RydWN0b3IoKSB7IH1cblxuICBwcml2YXRlIGNvbnRyb2xsZXI6IGFueTtcbiAgcHJpdmF0ZSBtZXRob2RzOiBNYXA8c3RyaW5nLCBzdHJpbmc+O1xuXG4gIC8qKlxuICAgKiBAaW50ZXJuYWxcbiAgICogUmVnaXN0ZXJzIHByb3ZpZGVkIGNvbnRyb2xsZXIgdG8gdGhlIEJyb3dzZXIgb2JqZWN0LCBzbyBpdCBjYW4gYmUgYWNjZWQgYnkgLk5FVFxuICAgKiBAcGFyYW0gY29udHJvbGxlciB0aGUgY29udHJvbGxlciB0byByZWdpc3Rlci5cbiAgICovXG4gIHB1YmxpYyByZWdpc3RlckNvbnRyb2xsZXIoY29udHJvbGxlcjogYW55KTogdm9pZCB7XG4gICAgdGhpcy5jb250cm9sbGVyID0gY29udHJvbGxlcjtcbiAgICBjb25zdCBtZXRob2ROYW1lcyA9IE9iamVjdC5nZXRPd25Qcm9wZXJ0eU5hbWVzKE9iamVjdC5nZXRQcm90b3R5cGVPZihjb250cm9sbGVyKSk7XG4gICAgdGhpcy5tZXRob2RzID0gbmV3IE1hcDxzdHJpbmcsIHN0cmluZz4oKTtcbiAgICBtZXRob2ROYW1lcy5mb3JFYWNoKG1ldGhvZCA9PiB0aGlzLm1ldGhvZHMuc2V0KG1ldGhvZC50b1VwcGVyQ2FzZSgpLCBtZXRob2QpKTtcbiAgfVxuXG4gIC8qKlxuICAgKiBAaW50ZXJuYWxcbiAgICovXG4gIHB1YmxpYyBoYW5kbGVSZXF1ZXN0KHJlcXVlc3Q6IEpzb25SZXF1ZXN0KTogYW55IHtcbiAgICBjb25zdCB1cHBlckNhc2VNZXRob2Q6IHN0cmluZyA9IHJlcXVlc3QubWV0aG9kLnRvVXBwZXJDYXNlKCk7XG4gICAgY29uc3QgbWV0aG9kTmFtZTogc3RyaW5nID0gdGhpcy5tZXRob2RzLmdldCh1cHBlckNhc2VNZXRob2QpO1xuXG4gICAgLy8gQ2hlY2sgdGhlIG1ldGhvZCBuYW1lXG4gICAgaWYgKG1ldGhvZE5hbWUgPT0gbnVsbCkge1xuICAgICAgIC8vIGV4Y2VwdGlvbiA9PiBKc29uRXhjZXB0aW9uXG4gICAgICAgY29uc3QgZXhjZXB0aW9uOiBKc29uRXhjZXB0aW9uID0ge2RhdGE6IHVuZGVmaW5lZCwgY29kZTogLTMyNjAxLCBtZXNzYWdlOiAnTWV0aG9kOiBcXCcnICsgcmVxdWVzdC5tZXRob2QgKyAnXFwnIGRvZXNuXFwndCBleGlzdCBpbiBBbmd1bGFyISd9O1xuICAgICAgIGNvbnNvbGUuZXJyb3IoZXhjZXB0aW9uKTtcbiAgICAgICB0aHJvdyBuZXcgRXZhbEVycm9yKEpTT04uc3RyaW5naWZ5KGV4Y2VwdGlvbikpO1xuICAgIH1cblxuICAgIC8vIENoZWNrIHRoZSBudW1iZXIgb2YgcGFyYW1ldGVyc1xuICAgIGNvbnN0IGNvbnRyb2xsZXJQYXJhbUNvdW50ID0gdGhpcy5jb250cm9sbGVyW21ldGhvZE5hbWVdLmxlbmd0aDtcbiAgICBjb25zdCByZXF1ZXN0UGFyYW1Db3VudCA9IHJlcXVlc3QucGFyYW1zLmxlbmd0aDtcbiAgICBpZiAoY29udHJvbGxlclBhcmFtQ291bnQgIT09IHJlcXVlc3RQYXJhbUNvdW50KSB7XG4gICAgICAgLy8gZXhjZXB0aW9uID0+IEpzb25FeGNlcHRpb25cbiAgICAgICBjb25zdCBleGNlcHRpb246IEpzb25FeGNlcHRpb24gPSB7XG4gICAgICAgICBkYXRhOiB1bmRlZmluZWQsXG4gICAgICAgICBjb2RlOiAtMzI2MDIsXG4gICAgICAgICBtZXNzYWdlOiAnTnVtYmVyIG9mIHBhcmFtZXRlcnMgZG9uXFwndCBtYXRjaCEgJyArIGNvbnRyb2xsZXJQYXJhbUNvdW50ICsgJyBwYXJhbXMgZm91bmQgaW4gQW5ndWxhciBhbmQgJyArIHJlcXVlc3RQYXJhbUNvdW50ICsgJyBwYXJhbXMgZm91bmQgaW4gdGhlIHJlcXVlc3QuJ1xuICAgICAgICB9O1xuICAgICAgIGNvbnNvbGUuZXJyb3IoZXhjZXB0aW9uKTtcbiAgICAgICB0aHJvdyBuZXcgRXZhbEVycm9yKEpTT04uc3RyaW5naWZ5KGV4Y2VwdGlvbikpO1xuICAgIH1cblxuICAgIGNvbnN0IHJlc3VsdCA9IHRoaXMuY29udHJvbGxlclttZXRob2ROYW1lXSguLi5yZXF1ZXN0LnBhcmFtcyk7XG4gICAgcmV0dXJuIHJlc3VsdDtcbiAgfVxufVxuIl19
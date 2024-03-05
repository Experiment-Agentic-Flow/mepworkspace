//Mock VM for System Manager Row
export class SystemManagerRowVm {
    order: number;
    switchValue: boolean;
    label: string;
    index:number;

    createMocks(number : number) : SystemManagerRowVm[] {
        let mockList: SystemManagerRowVm[] = [];
        for (let i = 0; i < number; i++) {
            let mock = new SystemManagerRowVm();
            mock.order = i;
            mock.switchValue = i % 2 === 0 ? true : false;
            mock.label = "A ridiculously long System 901 - " + i;
            index: undefined;
            mockList.push(mock);
        }
        return mockList;
    }

}
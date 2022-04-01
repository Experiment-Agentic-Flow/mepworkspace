import { DrawingListModel } from "./drawing-list.model";

describe('DrawingListModel', () => {

    it('should create', () => {
        const subject = new DrawingListModel(<any>{});
        expect(subject).toBeTruthy();
    });

    it('should provide the drawing image path ', () => {
        const drawing = { imagePath: "image-path" }
        const subject = new DrawingListModel(<any>drawing);

        expect(subject.imagePath).toEqual('image-path')
    });

    it('should provide the drawing thumbnail path ', () => {
        const drawing = { thumbnailPath: "thumbnail-path" }
        const subject = new DrawingListModel(<any>drawing);

        expect(subject.thumbnailPath).toEqual('thumbnail-path')
    });

    it('should provide the drawing name', () => {
        const subject = new DrawingListModel(<any>{ name: 'drawing-name' });
        
        expect(subject.name).toEqual('drawing-name')
    });   

    it('should set the drawing name', () => {
        const subject = new DrawingListModel(<any>{ name: 'drawing-name' });
        
        subject.name = 'drawing-name-edit';
       
        expect(subject.name).toEqual('drawing-name-edit');
    });

    it('should provide the drawing create date', () => {
      const drawing = { createdDate: '2000-01-01' };
        const subject = new DrawingListModel(<any>drawing);

        expect(subject.createdDate).toEqual('2000-01-01')
    });
   
    it('should provide the drawing converting status', () => {
        const drawing = { isConverting: true }
        const subject = new DrawingListModel(<any>drawing);

        expect(subject.isConverting).toBe(true);
    });

    it('should provide the drawing order', () => {
        const drawing = { order: 1 }
        const subject = new DrawingListModel(<any>drawing);

        expect(subject.order).toBe(1);
    });

    it('should provide the drawing ID', () => {
        const drawing = { id: 'dummy-id' }
        const subject = new DrawingListModel(<any>drawing);

        expect(subject.id).toBe('dummy-id');
    });

    it('should provide the rotation value', () => {
        const drawing = { id: 'dummy-id' }
        const subject = new DrawingListModel(<any>drawing);

        expect(subject.id).toBe('dummy-id');
    });

    it('should provide the hasAnnotation value', () => {
        const drawing = { hasAnnotations: true }
        const subject = new DrawingListModel(<any>drawing);

        expect(subject.hasAnnotations).toBeTruthy();
    });

    it('should provide the transformation matrix value', () => {
        const drawing = {
            transformMatrix: {
                a: 1,
                b: 1,
                c: 1,
                d: 1,
                tx: 1,
                ty: 1
            }
        }
        const subject = new DrawingListModel(<any>drawing);

        expect(subject.transformMatrix).toEqual({
            a: 1,
            b: 1,
            c: 1,
            d: 1,
            tx: 1,
            ty: 1
        });

    });

    describe('Property: disabled', () => {
        it('should be flagged as disabled when the drawing is converting', () => {
            const drawing = { isConverting: true }
            const subject = new DrawingListModel(<any>drawing);

            expect(subject.disabled).toBe(true);
        });
    });
});


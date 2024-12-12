import jestConfigBuilder from '../../../../jest.config-builder';

export default jestConfigBuilder('sysque/toolbelt/feature', {
    coverageThreshold: {
        global : {
            functions : 90,
            statements : 93,
            branches : 78,
            lines : 93,
        },
    },
});
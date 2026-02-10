import jestConfigBuilder from '../../../../jest.config-builder.mts';

export default jestConfigBuilder('sysque/toolbelt/feature', {
    coverageThreshold: {
        global : {
            functions : 90,
            statements : 92,
            branches : 71,
            lines : 92,
        },
    },
});

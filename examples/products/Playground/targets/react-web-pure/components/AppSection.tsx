import type { PropsWithChildren, ReactElement } from 'react';

import type {
    UC,
    UCInput,
    UCOPIBase,
} from '../../../../../../dist/esm/index.js';
import {
    UCContainer,
    useDIContext,
} from '../../../../../../dist/esm/index.react.js';
import Block from './Block.js';

interface Props<
    I extends UCInput | undefined = undefined,
    OPI0 extends UCOPIBase | undefined = undefined,
    OPI1 extends UCOPIBase | undefined = undefined,
> {
    uc: UC<I, OPI0, OPI1>;
}

export default function AppSection<
    I extends UCInput | undefined = undefined,
    OPI0 extends UCOPIBase | undefined = undefined,
    OPI1 extends UCOPIBase | undefined = undefined,
>({ children, uc }: PropsWithChildren<Props<I, OPI0, OPI1>>): ReactElement {
    const { wordingManager } = useDIContext();

    return (
        <UCContainer uc={uc}>
            <Block
                id={uc.def.metadata.name}
                level={2}
                title={wordingManager.uc(uc.def).label}
            >
                {children}
            </Block>
        </UCContainer>
    );
}

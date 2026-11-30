import type { PropsWithChildren, ReactElement } from 'react';

export default function Steps({ children }: PropsWithChildren): ReactElement {
    return (
        <ol
            style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
                margin: 0,
                paddingLeft: 27,
            }}
        >
            {children}
        </ol>
    );
}

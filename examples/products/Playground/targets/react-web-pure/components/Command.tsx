import type { ReactElement } from 'react';

interface Props {
    children: string;
}

export default function Command({ children }: Props): ReactElement {
    return (
        <pre
            style={{
                backgroundColor: 'var(--paper-2)',
                fontSize: 13,
                lineHeight: 1.6,
                margin: '6px 0 0',
                overflowWrap: 'anywhere',
                padding: '10px 16px',
                whiteSpace: 'pre-wrap',
            }}
        >
            <code>{children}</code>
        </pre>
    );
}

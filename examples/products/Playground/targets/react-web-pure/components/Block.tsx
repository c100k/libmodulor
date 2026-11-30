import type { PropsWithChildren, ReactElement, ReactNode } from 'react';

interface Props {
    actions?: ReactNode;
    id?: string;
    level: 1 | 2;
    title: string;
}

export default function Block({
    actions,
    children,
    id,
    level,
    title,
}: PropsWithChildren<Props>): ReactElement {
    const main = level === 1;
    const border = `1px solid ${main ? 'var(--ink)' : 'var(--rule)'}`;
    const Heading = main ? 'h2' : 'h3';

    return (
        <section
            id={id}
            style={{ backgroundColor: 'var(--paper)', border, minWidth: 0 }}
        >
            <header
                style={{
                    alignItems: 'baseline',
                    backgroundColor: main ? 'var(--paper-2)' : undefined,
                    borderBottom: border,
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: 16,
                    justifyContent: 'space-between',
                    padding: '10px 16px',
                }}
            >
                <Heading
                    style={{
                        border: 'none',
                        fontSize: main ? 21 : 16,
                        margin: 0,
                        maxWidth: 'none',
                        padding: 0,
                    }}
                >
                    {title}
                </Heading>
                {actions}
            </header>
            <div
                style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 16,
                    padding: 16,
                }}
            >
                {children}
            </div>
        </section>
    );
}

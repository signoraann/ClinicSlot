import type { ReactNode } from 'react';

interface Props {
    title: string;
    subtitle?: string;
    wide?: boolean;
    children: ReactNode;
}

/** b — занято, f — свободно, x — недоступно */
const PATTERN = 'bffbxf' + 'fbbffb' + 'xfbfbf' + 'bffxbb' + 'fbfbff';

export function AuthLayout({ title, subtitle, wide, children }: Props) {
    return (
        <div className="auth-split">
            <aside className="auth-split__aside">
                <div className="brand-mark">
                    <span className="cross">+</span>
                    <span>ClinicSlot</span>
                </div>
                <div>
                    <h2 className="auth-split__headline">Запись на приём без очередей и таблиц</h2>
                    <p className="auth-split__lead">
                        Расписание врачей, записи пациентов и аналитика загрузки клиники в одном приложении.
                    </p>
                    <div className="slot-grid" aria-hidden="true">
                        {PATTERN.split('').map((cell, i) => (
                            <span key={i} className={`slot-cell slot-cell--${cell}`} />
                        ))}
                    </div>
                    <ul className="slot-legend" aria-hidden="true">
                        <li>
                            <i className="f" />
                            свободно
                        </li>
                        <li>
                            <i className="b" />
                            занято
                        </li>
                        <li>
                            <i className="x" />
                            недоступно
                        </li>
                    </ul>
                </div>
                <div />
            </aside>
            <main className="auth-split__main">
                <div className={wide ? 'auth-form auth-form--wide' : 'auth-form'}>
                    <div className="auth-form__brand brand-mark">
                        <span className="cross">+</span>
                        <span>ClinicSlot</span>
                    </div>
                    <h1 className="auth-form__title">{title}</h1>
                    {subtitle && <p className="auth-form__sub">{subtitle}</p>}
                    {children}
                </div>
            </main>
        </div>
    );

}

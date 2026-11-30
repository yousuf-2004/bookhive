import { Logo } from '../Header/Navbar';

const AuthCard = ({ title, subtitle, children, footer }) => (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
        <div className="card w-full max-w-md bg-base-100 border border-base-300 shadow-xl">
            <div className="card-body gap-5 p-8">
                <div className="text-center">
                    <div className="flex justify-center mb-4"><Logo /></div>
                    <h1 className="text-2xl font-bold">{title}</h1>
                    {subtitle && <p className="text-base-content/70 mt-1">{subtitle}</p>}
                </div>
                {children}
                {footer && <p className="text-center text-sm text-base-content/70">{footer}</p>}
            </div>
        </div>
    </div>
);

export const Field = ({ label, error, ...props }) => (
    <fieldset className="fieldset">
        <legend className="fieldset-legend">{label}</legend>
        <input className={`input w-full ${error ? 'input-error' : ''}`} {...props} />
        {error && <p className="label text-error">{error}</p>}
    </fieldset>
);

export default AuthCard;

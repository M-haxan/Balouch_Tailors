import AuthLayout from './AuthLayout';
import { AuthButton, PasswordField } from './AuthFields';

// Sign-in screen of the admin and the karigar. "children" is the email or phone field.
const LoginForm = ({ login, credentials, password, setPassword, forgotPassword, children }) => {
  const handleSubmit = (e) => {
    e.preventDefault();
    if (Object.values(credentials).every(Boolean)) login.mutate(credentials);
  };

  return (
    <AuthLayout subtitle="Sign in to your account" isPending={login.isPending}>
      <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
        {children}
        <PasswordField label="Password" value={password} onChange={setPassword} placeholder="••••••••" />

        <div className="flex items-center justify-between text-[11px] sm:text-xs text-gray-500">
          <label className="flex items-center gap-1.5 sm:gap-2 cursor-pointer select-none">
            <input type="checkbox" className="accent-black rounded" />
            <span>Remember me</span>
          </label>
          {forgotPassword}
        </div>

        <AuthButton disabled={login.isPending}>{login.isPending ? 'Signing in...' : 'Sign In'}</AuthButton>
      </form>

      {login.isError && (
        <p className="mt-4 text-xs sm:text-sm text-red-600 text-center font-medium">
          {login.error?.response?.data?.message || login.error?.message || 'Login failed'}
        </p>
      )}
    </AuthLayout>
  );
};

export default LoginForm;

import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FiLock } from 'react-icons/fi';
import AuthLayout from '../components/auth/AuthLayout';
import { AuthButton, PasswordChecklist, PasswordField } from '../components/auth/AuthFields';
import { useResetPasswordMutation } from '../hooks/useAuth';
import { validatePassword } from '../utils/validators';

const ResetPassword = () => {
  const { token } = useParams();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const resetPasswordMutation = useResetPasswordMutation();

  const passwordStatus = validatePassword(password);
  const passwordsMatch = password && confirmPassword && password === confirmPassword;

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!token) {
      toast.error('Invalid or missing password reset token.');
      return;
    }

    if (!passwordStatus.isValid) {
      toast.error(passwordStatus.error);
      return;
    }

    if (password !== confirmPassword) {
      toast.error('Passwords do not match.');
      return;
    }

    resetPasswordMutation.mutate({ token, password });
  };

  return (
    <AuthLayout subtitle="Reset your account password" isPending={resetPasswordMutation.isPending} showBackLink>
      <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
        <PasswordField label="New Password *" icon={FiLock} value={password} onChange={setPassword} placeholder="Min. 8 chars with special symbol" />
        <PasswordField label="Confirm New Password *" icon={FiLock} value={confirmPassword} onChange={setConfirmPassword} placeholder="Re-enter new password" />
        <PasswordChecklist title="Password Security Checklist:" password={password} confirmPassword={confirmPassword} status={passwordStatus} />
        <AuthButton disabled={resetPasswordMutation.isPending || !passwordStatus.isValid || (confirmPassword && !passwordsMatch)}>
          {resetPasswordMutation.isPending ? 'Resetting Password...' : 'Save New Password & Sign In'}
        </AuthButton>
      </form>
    </AuthLayout>
  );
};

export default ResetPassword;

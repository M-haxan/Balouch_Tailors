import { useState } from 'react';
import { toast } from 'react-toastify';
import { FiLock, FiMail, FiShield, FiUser } from 'react-icons/fi';
import AuthLayout from '../components/auth/AuthLayout';
import { AuthButton, PasswordChecklist, PasswordField, TextField } from '../components/auth/AuthFields';
import { useRegisterAdminMutation } from '../hooks/useAuth';
import { validatePassword } from '../utils/validators';

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const registerAdmin = useRegisterAdminMutation();

  const passwordStatus = validatePassword(password);
  const passwordsMatch = password && confirmPassword && password === confirmPassword;

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!name.trim() || !email.trim() || !password) {
      toast.error('Please fill in all required fields.');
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

    registerAdmin.mutate({
      name: name.trim(),
      email: email.trim(),
      password
    });
  };

  return (
    <AuthLayout
      subtitle="Create an administrative account"
      isPending={registerAdmin.isPending}
      showBackLink
      badge={(
        <div className="flex items-center gap-1.5 mt-3">
          <FiShield className="text-gold text-sm" />
          <span className="text-[10px] font-black uppercase tracking-widest text-gray-700 bg-gray-100 px-2 py-0.5 rounded border border-gray-200">
            Direct Admin Registration
          </span>
        </div>
      )}
    >
      <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
        <TextField label="Full Name *" icon={FiUser} value={name} onChange={setName} placeholder="Master Zubair Balouch" />
        <TextField label="Email Address *" icon={FiMail} type="email" value={email} onChange={setEmail} placeholder="admin@balouchtailors.app" />
        <PasswordField label="Password *" icon={FiLock} value={password} onChange={setPassword} placeholder="Min. 8 chars with special symbol" />
        <PasswordField label="Confirm Password *" icon={FiLock} value={confirmPassword} onChange={setConfirmPassword} placeholder="Re-enter password" />
        <PasswordChecklist title="Password Security Requirements:" password={password} confirmPassword={confirmPassword} status={passwordStatus} />
        <AuthButton
          disabled={registerAdmin.isPending || !passwordStatus.isValid || (confirmPassword && !passwordsMatch)}
          className="uppercase tracking-wider"
        >
          {registerAdmin.isPending ? 'Creating Account...' : 'Register Admin Account'}
        </AuthButton>
      </form>
    </AuthLayout>
  );
};

export default Register;

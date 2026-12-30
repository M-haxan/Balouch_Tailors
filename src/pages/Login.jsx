import { useState } from 'react';
import { FiMail } from 'react-icons/fi';
import LoginForm from '../components/auth/LoginForm';
import { TextField } from '../components/auth/AuthFields';
import ForgotPasswordModal from '../components/ForgotPasswordModal';
import { useLoginMutation } from '../hooks/useAuth';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isForgotModalOpen, setIsForgotModalOpen] = useState(false);
  const login = useLoginMutation();

  return (
    <>
      <LoginForm
        login={login}
        credentials={{ email, password }}
        password={password}
        setPassword={setPassword}
        forgotPassword={(
          <button
            type="button"
            onClick={() => setIsForgotModalOpen(true)}
            className="hover:text-black font-semibold transition-colors focus:outline-none"
          >
            Forgot password?
          </button>
        )}
      >
        <TextField label="Email Address" icon={FiMail} type="email" value={email} onChange={setEmail} placeholder="admin@example.com" />
      </LoginForm>

      <ForgotPasswordModal isOpen={isForgotModalOpen} onClose={() => setIsForgotModalOpen(false)} initialEmail={email} />
    </>
  );
};

export default Login;

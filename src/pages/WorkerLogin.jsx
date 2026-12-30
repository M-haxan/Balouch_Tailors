import { useState } from 'react';
import { FiPhone } from 'react-icons/fi';
import LoginForm from '../components/auth/LoginForm';
import { TextField } from '../components/auth/AuthFields';
import { useWorkerLoginMutation } from '../hooks/useAuth';

const WorkerLogin = () => {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const login = useWorkerLoginMutation();

  return (
    <LoginForm
      login={login}
      credentials={{ phone, password }}
      password={password}
      setPassword={setPassword}
      forgotPassword={<a href="#" className="hover:text-black transition-colors">Forgot password?</a>}
    >
      <TextField label="Phone Number" icon={FiPhone} type="tel" value={phone} onChange={setPhone} placeholder="e.g. 03001234567" />
    </LoginForm>
  );
};

export default WorkerLogin;

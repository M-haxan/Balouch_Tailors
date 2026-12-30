import { useState } from 'react';
import { FiCheckCircle, FiEye, FiEyeOff, FiXCircle } from 'react-icons/fi';

const INPUT = 'w-full border border-gray-200 rounded py-2.5 sm:py-3 text-xs sm:text-sm text-gray-800 focus:outline-none focus:border-black transition-colors';

const Label = ({ icon: Icon, children }) => (
  <label className="block text-[11px] sm:text-xs font-bold text-gray-700 uppercase tracking-widest mb-1.5 flex items-center gap-1">
    {Icon && <Icon className="text-gray-400 text-xs sm:text-sm" />} {children}
  </label>
);

export const TextField = ({ label, icon, type = 'text', value, onChange, placeholder }) => (
  <div>
    <Label icon={icon}>{label}</Label>
    <input
      type={type}
      required
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className={`${INPUT} px-3.5 sm:px-4`}
    />
  </div>
);

// Password box with the eye button
export const PasswordField = ({ label, icon, value, onChange, placeholder }) => {
  const [isVisible, setIsVisible] = useState(false);
  return (
    <div>
      <Label icon={icon}>{label}</Label>
      <div className="relative">
        <input
          type={isVisible ? 'text' : 'password'}
          required
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={`${INPUT} pl-3.5 pr-11 sm:pl-4 sm:pr-12`}
        />
        <button
          type="button"
          onClick={() => setIsVisible(!isVisible)}
          className="absolute inset-y-0 right-0 flex items-center pr-3.5 sm:pr-4 text-gray-400 hover:text-black focus:outline-none"
        >
          {isVisible ? <FiEyeOff size={16} /> : <FiEye size={16} />}
        </button>
      </div>
    </div>
  );
};

const Rule = ({ isMet, children }) => (
  <div className="flex items-center gap-2">
    {isMet
      ? <FiCheckCircle className="text-emerald-600 shrink-0 text-xs" />
      : <FiXCircle className="text-gray-400 shrink-0 text-xs" />}
    <span className={isMet ? 'text-emerald-700 font-bold' : 'text-gray-600'}>{children}</span>
  </div>
);

// Live list of what a new password still needs; "status" comes from validatePassword
export const PasswordChecklist = ({ title, password, confirmPassword, status }) => {
  const passwordsMatch = password && password === confirmPassword;
  return (
    <div className="bg-gray-50 p-3.5 rounded border border-gray-200 space-y-1.5 text-[11px]">
      <span className="text-gray-500 font-bold uppercase tracking-wider text-[10px] block mb-1">{title}</span>
      <Rule isMet={status.lengthValid}>At least 8 characters long ({password.length}/8)</Rule>
      <Rule isMet={status.specialCharValid}>
        At least one special symbol (e.g. <code className="bg-gray-200 px-1 py-0.5 rounded font-bold text-gray-800">!@#$%^&*</code>)
      </Rule>
      {confirmPassword && (
        <div className="flex items-center gap-2 pt-0.5 border-t border-gray-200">
          {passwordsMatch
            ? <FiCheckCircle className="text-emerald-600 shrink-0 text-xs" />
            : <FiXCircle className="text-rose-500 shrink-0 text-xs" />}
          <span className={passwordsMatch ? 'text-emerald-700 font-bold' : 'text-rose-600 font-bold'}>
            {passwordsMatch ? 'Passwords match' : 'Passwords do not match'}
          </span>
        </div>
      )}
    </div>
  );
};

export const AuthButton = ({ disabled, className = '', children }) => (
  <button
    type="submit"
    disabled={disabled}
    className={`w-full bg-black text-white text-xs sm:text-sm font-bold py-3 sm:py-3.5 rounded hover:bg-gray-800 transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
  >
    {children}
  </button>
);

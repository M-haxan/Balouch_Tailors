import { FiX } from 'react-icons/fi';

export const FIELD = 'w-full border border-gray-300 focus:border-black rounded p-2.5 outline-none';

// Frame of a small form window: title, close button and save button
const FormModal = ({ title, subtitle, closeModal, onSubmit, isPending, submitLabel, pendingLabel, children }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
    <div className="bg-white rounded border border-gray-200 shadow-2xl w-full max-w-md max-h-[92vh] overflow-y-auto p-6 relative">
      <button type="button" onClick={closeModal} className="absolute top-4 right-4 text-gray-400 hover:text-black text-lg cursor-pointer">
        <FiX />
      </button>

      <h3 className="text-lg font-black text-[#0F172A] uppercase tracking-wider mb-1 pr-6 flex items-center gap-2">
        <span className="w-1.5 h-3.5 bg-gold rounded-sm"></span>
        {title}
      </h3>
      <p className="text-xs text-gray-500 mb-4">{subtitle}</p>

      <form onSubmit={onSubmit} className="space-y-4 text-xs font-bold">
        {children}
        <button
          type="submit"
          disabled={isPending}
          className="w-full bg-[#0F172A] hover:bg-gold text-white hover:text-[#0F172A] font-black p-3 rounded transition shadow-md mt-4 cursor-pointer disabled:opacity-60"
        >
          {isPending ? pendingLabel : submitLabel}
        </button>
      </form>
    </div>
  </div>
);

export default FormModal;

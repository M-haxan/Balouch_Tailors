import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiLink, FiPlus, FiScissors, FiUserPlus, FiUsers, FiX } from 'react-icons/fi';
import { useGetCustomers } from '../hooks/useCustomers';
import { useChangeFamilyHead, useGetFamily, useLinkFamilyMember, useMakeIndependent } from '../hooks/useFamily';
import { familyCode, newOrderPath } from '../utils/family';
import { formatPhone } from '../utils/formatters';
import CustomerMeasurementFormModal from './CustomerMeasurementFormModal';
import FamilyMemberFormModal, { RELATIONS } from './FamilyMemberFormModal';
import Preloader from './Preloader';

const inputClass = 'w-full border-2 border-gray-200 focus:border-black rounded p-2.5 text-xs font-bold outline-none bg-white mt-1';
const primaryButton = 'px-4 py-2 bg-[#0F172A] hover:bg-[#DFAC43] text-[#DFAC43] hover:text-[#0F172A] font-black rounded text-xs disabled:opacity-50 cursor-pointer';
const smallButton = 'px-2.5 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold rounded text-[11px] border border-gray-200 whitespace-nowrap cursor-pointer';

const Dialog = ({ title, closeModal, onSubmit, isPending, submitLabel, disabled, children }) => (
  <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
    <form
      onSubmit={(e) => { e.preventDefault(); onSubmit(); }}
      className="bg-white rounded shadow-2xl w-full max-w-md border border-gray-200 max-h-[90vh] overflow-y-auto"
    >
      <div className="flex justify-between items-center p-4 border-b border-gray-100 bg-gray-50">
        <h2 className="text-base font-black text-gray-900">{title}</h2>
        <button type="button" onClick={closeModal} className="p-2 text-gray-400 hover:text-black" aria-label="Close"><FiX /></button>
      </div>
      <div className="p-5 space-y-4 text-xs font-bold text-gray-600">{children}</div>
      <div className="flex justify-end gap-2 p-4 border-t border-gray-100">
        <button type="button" onClick={closeModal} className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded text-xs cursor-pointer">Cancel</button>
        <button type="submit" disabled={isPending || disabled} className={primaryButton}>{isPending ? 'Saving...' : submitLabel}</button>
      </div>
    </form>
  </div>
);

// Someone who is already a customer joins the family
const LinkCustomerDialog = ({ head, closeModal }) => {
  const { data: customers = [], isLoading } = useGetCustomers();
  const { mutate: link, isPending } = useLinkFamilyMember();
  const [search, setSearch] = useState('');
  const [customerId, setCustomerId] = useState('');
  const [relation, setRelation] = useState('Son');

  const heads = new Set(customers.map((c) => c.familyHead?._id).filter(Boolean));
  const query = search.trim().toLowerCase();
  const options = customers.filter((c) =>
    c._id !== head._id && !c.familyHead && !heads.has(c._id) &&
    (!query || c.name.toLowerCase().includes(query) || formatPhone(c.phone).includes(query)));

  return (
    <Dialog
      title="Link Existing Customer"
      closeModal={closeModal}
      isPending={isPending}
      disabled={!options.some((c) => c._id === customerId)}
      submitLabel="Add to Family"
      onSubmit={() => link({ customerId: head._id, data: { customerId, relation } }, { onSuccess: closeModal })}
    >
      <p className="font-semibold">Their old orders and old khata stay in their own name. New orders go on {head.name}.</p>
      <label className="block">Search
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Name or phone" className={inputClass} />
      </label>
      <label className="block">Customer *
        <select size={6} value={customerId} onChange={(e) => setCustomerId(e.target.value)} className={inputClass}>
          {isLoading && <option disabled>Loading...</option>}
          {options.map((c) => <option key={c._id} value={c._id}>{c.name} - {formatPhone(c.phone)}</option>)}
        </select>
      </label>
      <label className="block">Relation to {head.name}
        <select value={relation} onChange={(e) => setRelation(e.target.value)} className={inputClass}>
          {RELATIONS.map((r) => <option key={r}>{r}</option>)}
        </select>
      </label>
    </Dialog>
  );
};

const IndependentDialog = ({ member, head, closeModal }) => {
  const { mutate: leave, isPending } = useMakeIndependent();
  const [phone, setPhone] = useState(member.phone ? formatPhone(member.phone) : '');
  const [address, setAddress] = useState(member.address || head.address || '');
  return (
    <Dialog
      title={`Make ${member.name} Independent`}
      closeModal={closeModal}
      isPending={isPending}
      submitLabel="Make Independent"
      onSubmit={() => leave({ customerId: member._id, data: { phone, address } }, { onSuccess: closeModal })}
    >
      <p className="font-semibold">Sizes go with {member.name}. Old family bills stay with {head.name}.</p>
      <label className="block">Own phone *
        <input required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="e.g. 03001234567" className={inputClass} />
      </label>
      <label className="block">Address
        <input value={address} onChange={(e) => setAddress(e.target.value)} className={inputClass} />
      </label>
    </Dialog>
  );
};

const ChangeHeadDialog = ({ member, head, closeModal }) => {
  const { mutate: changeHead, isPending } = useChangeFamilyHead();
  const [phone, setPhone] = useState(formatPhone(member.phone || head.phone));
  const [moveAccount, setMoveAccount] = useState(null);
  const [oldHeadRelation, setOldHeadRelation] = useState('Father');
  const balance = Number(head.khataBalance) || 0;
  const balanceText = balance > 0 ? `Rs ${balance.toLocaleString()} due` : balance < 0 ? `Rs ${Math.abs(balance).toLocaleString()} credit` : 'Rs 0';

  return (
    <Dialog
      title={`Make ${member.name} the Family Head`}
      closeModal={closeModal}
      isPending={isPending}
      disabled={moveAccount === null}
      submitLabel="Change Head"
      onSubmit={() => changeHead(
        { customerId: head._id, data: { newHeadId: member._id, phone, moveAccount, oldHeadRelation } },
        { onSuccess: closeModal }
      )}
    >
      <label className="block">Phone of the new head *
        <input required value={phone} onChange={(e) => setPhone(e.target.value)} className={inputClass} />
      </label>
      <fieldset className="space-y-2">
        <legend>Old khata of {head.name} ({balanceText}) *</legend>
        <label className="flex items-start gap-2 border border-gray-200 rounded p-2.5 cursor-pointer">
          <input type="radio" name="moveAccount" checked={moveAccount === true} onChange={() => setMoveAccount(true)} />
          <span>Move all orders, payments and balance to {member.name}</span>
        </label>
        <label className="flex items-start gap-2 border border-gray-200 rounded p-2.5 cursor-pointer">
          <input type="radio" name="moveAccount" checked={moveAccount === false} onChange={() => setMoveAccount(false)} />
          <span>Keep old orders and balance with {head.name}. Only new orders go to {member.name}</span>
        </label>
      </fieldset>
      <label className="block">{head.name} is the new head's
        <select value={oldHeadRelation} onChange={(e) => setOldHeadRelation(e.target.value)} className={inputClass}>
          {RELATIONS.map((r) => <option key={r}>{r}</option>)}
        </select>
      </label>
    </Dialog>
  );
};

const CustomerFamilyTab = ({ customer }) => {
  const { data: family, isLoading, isError } = useGetFamily(customer._id);
  const [dialog, setDialog] = useState(null); // { type: 'add' | 'link' | 'sizes' | 'independent' | 'head', member }
  const closeDialog = () => setDialog(null);

  if (isLoading) return <Preloader size="section" label="Loading family..." />;
  if (isError) return <p className="text-center py-12 text-red-600 font-bold text-sm">Could not load the family. Please refresh the page.</p>;

  const { head, members } = family;
  const people = [head, ...members];

  return (
    <div className="bg-white border border-gray-200 rounded p-4 sm:p-6 shadow-sm space-y-4">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-gray-100 pb-4">
        <div>
          <h3 className="text-base sm:text-lg font-black text-gray-900 flex items-center gap-2">
            <FiUsers className="text-[#DFAC43]" /> {head.name} Family
            {head.familyNumber && <span className="bg-black text-[#DFAC43] text-xs px-2 py-0.5 rounded">{familyCode(head)}</span>}
          </h3>
          <p className="text-xs text-gray-500 mt-0.5">One bill and one khata, on {head.name}. Each person keeps their own sizes.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setDialog({ type: 'link' })} className={`${smallButton} flex items-center gap-1.5`}><FiLink /> Link Existing Customer</button>
          <button type="button" onClick={() => setDialog({ type: 'add' })} className={`${primaryButton} flex items-center gap-1.5`}><FiUserPlus /> Add Member</button>
        </div>
      </div>

      <div className="space-y-2">
        {people.map((person) => {
          const isHead = person._id === head._id;
          const sizes = person.measurements?.length || 0;
          const ownBalance = isHead ? 0 : Number(person.khataBalance) || 0;
          return (
            <div key={person._id} className={`flex flex-col md:flex-row md:items-center justify-between gap-3 border rounded p-3 ${isHead ? 'border-[#DFAC43] bg-amber-50/40' : 'border-gray-200'}`}>
              <div className="min-w-0">
                <Link to={`/admin/customers/${person._id}`} className="font-black text-sm text-gray-900 hover:underline">{person.name}</Link>
                <span className="ml-2 text-[10px] font-black uppercase bg-gray-100 border border-gray-200 px-1.5 py-0.5 rounded">
                  {isHead ? 'Family Head' : person.relation || 'Member'}
                </span>
                <p className="text-[11px] text-gray-500 font-semibold mt-1">
                  {sizes ? `${sizes} size(s) saved` : <span className="text-red-600">No size saved</span>}
                  {person.phone && ` • ${formatPhone(person.phone)}`}
                  {ownBalance !== 0 && <span className="text-amber-800"> • Own old khata: Rs {Math.abs(ownBalance).toLocaleString()} {ownBalance > 0 ? 'due' : 'credit'}</span>}
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button type="button" onClick={() => setDialog({ type: 'sizes', member: person })} className={`${smallButton} flex items-center gap-1`}><FiScissors /> Add Size</button>
                <Link to={newOrderPath(isHead ? person : { ...person, familyHead: head._id })} className={`${smallButton} flex items-center gap-1`}><FiPlus /> New Order</Link>
                {!isHead && (
                  <>
                    <button type="button" onClick={() => setDialog({ type: 'head', member: person })} className={smallButton}>Make Head</button>
                    <button type="button" onClick={() => setDialog({ type: 'independent', member: person })} className={smallButton}>Make Independent</button>
                  </>
                )}
              </div>
            </div>
          );
        })}
        {members.length === 0 && (
          <p className="text-center py-6 text-xs text-gray-500 font-bold border-2 border-dashed border-gray-200 rounded">
            No family members yet. Use "Add Member" to add children or others of this house.
          </p>
        )}
      </div>

      {dialog?.type === 'add' && (
        <FamilyMemberFormModal head={head} closeModal={closeDialog} onAdded={(member) => setDialog({ type: 'sizes', member })} />
      )}
      {dialog?.type === 'sizes' && (
        <CustomerMeasurementFormModal customer={dialog.member} config={{ mode: 'new' }} closeModal={closeDialog} />
      )}
      {dialog?.type === 'link' && <LinkCustomerDialog head={head} closeModal={closeDialog} />}
      {dialog?.type === 'independent' && <IndependentDialog member={dialog.member} head={head} closeModal={closeDialog} />}
      {dialog?.type === 'head' && <ChangeHeadDialog member={dialog.member} head={head} closeModal={closeDialog} />}
    </div>
  );
};

export default CustomerFamilyTab;

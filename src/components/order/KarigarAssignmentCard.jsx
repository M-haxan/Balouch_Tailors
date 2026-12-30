import { useState } from 'react';
import { toast } from 'react-toastify';
import { FiUserCheck, FiStar, FiUser, FiClock, FiScissors, FiCheck, FiAlertTriangle } from 'react-icons/fi';
import { useApproveSuit, useAssignSuitStage } from '../../hooks/useWorkers';
import ReworkModal from './ReworkModal';

// Give a suit to a karigar (or the owner) and pass / return it after inspection
const KarigarAssignmentCard = ({ order, suit, suitKey, workers, suitLocked }) => {
  const { mutate: assignStage, isPending: isAssigningStage } = useAssignSuitStage();
  const { mutate: approveSuit, isPending: isApproving } = useApproveSuit();
  // Karigar chosen but not saved yet, per suit (suitKey -> workerId | 'self')
  const [workerDrafts, setWorkerDrafts] = useState({});
  const [reworkSuit, setReworkSuit] = useState(null);

  const isUnderInspection = suit.stitchingStatus === 'Submitted for Inspection';
  const isRework = suit.stitchingStatus === 'Rework Required';
  const isStitched = suit.stitchingStatus === 'Stitched';

  const currentAssignedId = suit.stitching?.isSelf ? 'self' : (suit.assignedWorker?._id || suit.assignedWorker || '');
  const draftValue = workerDrafts[suitKey] !== undefined ? workerDrafts[suitKey] : currentAssignedId;
  const activeWorkerObj = workers.find(w => w._id === currentAssignedId) || (typeof suit.assignedWorker === 'object' ? suit.assignedWorker : null);

  const isStitchLocked = isStitched || isUnderInspection;          // QC / stitched suits cannot be re-assigned
  const isSuitAssigned = Boolean(currentAssignedId);
  const assignmentChanged = draftValue !== currentAssignedId;       // nothing new selected => nothing to send
  const canAssign = !suitLocked && !isStitchLocked && !isAssigningStage && assignmentChanged;

  const assignButtonLabel = isAssigningStage
    ? 'Assigning...'
    : isStitched
      ? 'Stitched'
      : isUnderInspection
        ? 'Under QC'
        : !assignmentChanged && currentAssignedId !== ''
          ? 'Assigned'
          : draftValue === '' && currentAssignedId !== ''
            ? 'Unassign'
            : currentAssignedId !== ''
              ? 'Re-assign'
              : 'Assign';

  const handleWorkerDraftChange = (sId, value) => {
    setWorkerDrafts(prev => ({
      ...prev,
      [sId]: value
    }));
  };

  const handleAssignWorker = (suitId) => {
    if (!canAssign) return; // double-click / stale state protection

    const data =
      draftValue === 'self'
        ? { stage: 'stitching', isSelf: true, workerId: null }
        : draftValue === ''
          ? { stage: 'stitching', isSelf: false, workerId: null }
          : { stage: 'stitching', isSelf: false, workerId: draftValue };

    assignStage(
      { orderId: order._id, suitId, data },
      {
        onSuccess: () => {
          // forget the draft: the select now follows the saved (refetched) assignment
          setWorkerDrafts(prev => {
            const next = { ...prev };
            delete next[suitKey];
            return next;
          });
        }
      }
    );
  };

  const handleApprove = (suitId) => {
    if (!isSuitAssigned) {
      toast.error('Please assign this suit to a Karigar or Owner/Self first.');
      return;
    }
    approveSuit({ orderId: order._id, suitId });
  };

  return (
    <>
      <div className="bg-slate-50 border border-gray-200 rounded p-3 shadow-2xs space-y-2.5">
        <div className="flex justify-between items-center">
          <label className="text-[11px] font-black text-gray-900 uppercase tracking-wider flex items-center gap-1.5">
            <FiUserCheck className="text-gold" /> Karigar Assignment
          </label>
          <span className={`text-[9px] font-black px-1.5 py-0.5 rounded uppercase ${
            isStitched ? 'bg-green-600 text-white' :
            isUnderInspection ? 'bg-gold text-black' :
            isRework ? 'bg-red-600 text-white' :
            suit.stitchingStatus === 'Assigned' ? 'bg-blue-600 text-white' :
            'bg-gray-700 text-gray-200'
          }`}>
            {suit.stitchingStatus || 'Pending'}
          </span>
        </div>

        <div className="text-[11px] font-bold text-gray-600 bg-white p-2 rounded border border-gray-200">
          <span className="text-[9px] text-gray-400 block uppercase mb-0.5">Current Assigned Status:</span>
          {suit.stitching?.isSelf ? (
            <span className="text-purple-700 font-black inline-flex items-center gap-1">
              <FiStar className="text-amber-500" /> Owner / Self Stitched
            </span>
          ) : activeWorkerObj ? (
            <span className="text-blue-700 font-black inline-flex items-center gap-1 truncate">
              <FiUser className="text-blue-600 shrink-0" /> {activeWorkerObj.name} (Rs {activeWorkerObj.perSuitWage})
            </span>
          ) : (
            <span className="text-amber-800 font-black inline-flex items-center gap-1">
              <FiClock className="text-amber-600" /> Unassigned (Pending)
            </span>
          )}
        </div>

                          <div className="space-y-1.5">
          <select
            value={draftValue}
            disabled={suitLocked || isStitchLocked || isAssigningStage}
            onChange={(e) => handleWorkerDraftChange(suitKey, e.target.value)}
            className="w-full border-2 border-gray-200 focus:border-black rounded p-2 outline-none text-xs font-bold bg-white disabled:bg-gray-200 disabled:cursor-not-allowed cursor-pointer"
          >
            <option value="">-- Select Karigar (Unassigned) --</option>
            <option value="self">Owner / Self (In-House Stitched)</option>
            <optgroup label="Registered Karigars">
              {workers.filter(w => w.isActive).map(w => (
                <option key={w._id} value={w._id}>{w.name} - Wage: Rs {w.perSuitWage}</option>
              ))}
            </optgroup>
          </select>

          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => handleAssignWorker(suit._id)}
              disabled={!canAssign}
              className="flex-1 bg-[#0F172A] hover:bg-gold text-white hover:text-[#0F172A] font-black py-1.5 px-2.5 rounded text-xs uppercase tracking-wider transition shadow-2xs flex items-center justify-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-[#0F172A] disabled:hover:text-white cursor-pointer"
            >
              <FiUserCheck /> {assignButtonLabel}
            </button>

            {!isStitched && !isUnderInspection && !suitLocked && (
              <button
                type="button"
                onClick={() => handleApprove(suit._id)}
                disabled={isApproving || !isSuitAssigned}
                className="bg-green-700 hover:bg-green-800 text-white font-black py-1.5 px-2.5 rounded text-xs uppercase tracking-wider transition shadow-2xs flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                title={!isSuitAssigned ? 'Assign a Karigar or Owner/Self first before Pass & Stitched' : 'Directly mark suit as QC Passed & Stitched'}
              >
                <FiScissors /> Pass & Stitched
              </button>
            )}
          </div>
        </div>

        {/* QC Approval / Rework Actions if under inspection */}
        {isUnderInspection && (
          <div className="bg-amber-100 border border-amber-300 rounded p-2.5 space-y-1.5">
            <div className="flex items-center gap-1.5 text-amber-950 font-black text-xs">
              <FiClock className="text-amber-800 text-sm shrink-0" />
              <span>Submitted for QC Inspection!</span>
            </div>
            <div className="flex gap-1.5">
              <button
                onClick={() => handleApprove(suit._id)}
                disabled={isApproving}
                className="flex-1 bg-green-600 hover:bg-green-700 text-white font-black text-xs py-1.5 px-2 rounded transition shadow flex items-center justify-center gap-1 cursor-pointer"
              >
                <FiCheck /> Approve (+ Rs {activeWorkerObj?.perSuitWage || 600})
              </button>
              <button
                onClick={() => setReworkSuit(suit)}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white font-black text-xs py-1.5 px-2 rounded transition shadow flex items-center justify-center gap-1 cursor-pointer"
              >
                <FiAlertTriangle /> Rework
              </button>
            </div>
          </div>
        )}
      </div>

      {reworkSuit && (
        <ReworkModal orderId={order._id} suit={reworkSuit} closeModal={() => setReworkSuit(null)} />
      )}
    </>
  );
};

export default KarigarAssignmentCard;

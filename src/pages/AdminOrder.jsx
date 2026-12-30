import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useGetCustomers } from '../hooks/useCustomers';
import { useCreateOrder, useUpdateOrder, useGetOrderById } from '../hooks/useOrder';
import { useGetTailoringServices } from '../hooks/useTailoringServices';
import { useNavigate, useSearchParams, useParams } from 'react-router-dom';
import { useGoBack } from '../hooks/useNavigationState';
import SectionNav from '../components/SectionNav';
import { toast } from 'react-toastify';
import useAuthStore from '../Store/authStore';
import { FiArrowLeft } from 'react-icons/fi';
import { newIdempotencyKey } from '../utils/idempotency';

import { familyHeadId } from '../utils/family';
import { unitsOf } from '../utils/capacity';
import { isPartlyDelivered } from '../utils/orderDelivery';
import FamilyMemberFormModal from '../components/FamilyMemberFormModal';
import CustomerMeasurementFormModal from '../components/CustomerMeasurementFormModal';
import OrderSuccessScreen from '../components/OrderSuccessScreen';
import OrderCustomerSection from '../components/OrderCustomerSection';
import OrderGarmentsSection from '../components/OrderGarmentsSection';
import OrderSummaryTable from '../components/OrderSummaryTable';
import OrderPaymentSection from '../components/OrderPaymentSection';
import OrderCameraModal from '../components/OrderCameraModal';
import { COMMON_TAGS } from '../components/OrderSuitCard';
import Preloader from '../components/Preloader';

export { COMMON_TAGS };

const FORM_SECTIONS = [
  { id: 'order-customer', label: 'Customer' },
  { id: 'order-garments', label: 'Garments' },
  { id: 'order-summary', label: 'Order Summary' },
  { id: 'order-payment', label: 'Delivery & Payment' }
];

// A person's saved style, used to pre-fill a suit
const styleDefaults = (person) => {
  const prefs = person?.stitchingPreferences;
  if (!prefs) return { tags: [], note: '' };
  const tags = prefs.tags && prefs.tags.length > 0 ? prefs.tags : [
    prefs.collar,
    prefs.sleeves,
    prefs.daman,
    prefs.frontPocket,
    prefs.sidePockets,
    prefs.shalwarPocket,
    prefs.patti,
    prefs.stitchingStyle,
    prefs.otherPreferences
  ].filter(Boolean);
  return { tags, note: [prefs.otherPreferences, prefs.customNotes].filter(Boolean).join('. ') };
};

const CreateOrder = () => {
  const navigate = useNavigate();
  const { id: editOrderId } = useParams();
  const isEditMode = Boolean(editOrderId);

  const [searchParams] = useSearchParams();
  const user = useAuthStore((state) => state.user);
  const isWorker = user?.role === 'worker';
  const goBack = useGoBack(isWorker ? '/worker/dashboard' : '/admin/allorders');
  const { data: customers = [], isLoading: loadingCustomers } = useGetCustomers({ view: 'sizes' });
  const { data: tailoringList = [], isLoading: loadingPricing } = useGetTailoringServices();
  const { mutate: createOrder, isPending: isCreating } = useCreateOrder();
  const { mutate: updateOrder, isPending: isUpdating } = useUpdateOrder();
  const { data: existingOrder, isLoading: loadingExistingOrder } = useGetOrderById(editOrderId);

  const isPending = isCreating || isUpdating;

  // Garment Categories & Customizations
  const garmentServices = useMemo(() => {
    return tailoringList.filter(item => item.itemType === 'service');
  }, [tailoringList]);

  const customizationList = useMemo(() => {
    return tailoringList.filter(item => item.itemType === 'customization');
  }, [tailoringList]);

  // State Management
  const [customerId, setCustomerId] = useState(searchParams.get('customerId') || '');
  const [orderStatus, setOrderStatus] = useState('Pending');   // pehle 'Booked' tha (backend reject karta hai)

  useEffect(() => {
    const paramCustId = searchParams.get('customerId');
    if (paramCustId) {
      setCustomerId(paramCustId);
    }
  }, [searchParams]);

  const [bookingDate, setBookingDate] = useState(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  });
  const [deliveryDate, setDeliveryDate] = useState('');
  const [advancePaid, setAdvancePaid] = useState('');
  const [advancePaymentMethod, setAdvancePaymentMethod] = useState('Cash');
  const [savedOrder, setSavedOrder] = useState(null);
  const [alterations, setAlterations] = useState([]);
  const [discountPercent, setDiscountPercent] = useState('');

  // Live Camera Capture States
  const [cameraSuitIndex, setCameraSuitIndex] = useState(null);
  const [cameraStream, setCameraStream] = useState(null);
  const videoRef = useRef(null);

  // Pre-fill form when editing existing order
  useEffect(() => {
    if (existingOrder && isEditMode) {
      // '' means the order's own customer
      const wearerIdOf = (item) => {
        const wearerId = item.wearer?._id || item.wearer || '';
        return wearerId === (existingOrder.customer?._id || existingOrder.customer) ? '' : wearerId;
      };
      if (existingOrder.customer) {
        setCustomerId(existingOrder.customer?._id || existingOrder.customer || '');
      }
      if (existingOrder.bookingDate) {
        setBookingDate(new Date(existingOrder.bookingDate).toISOString().split('T')[0]);
      }
      if (existingOrder.deliveryDate) {
        setDeliveryDate(new Date(existingOrder.deliveryDate).toISOString().split('T')[0]);
      }
      if (existingOrder.advancePaid !== undefined) {
        setAdvancePaid(String(existingOrder.advancePaid));
      }
      if (existingOrder.discountPercent !== undefined && existingOrder.discountPercent > 0) {
        setDiscountPercent(String(existingOrder.discountPercent));
      }
      if (existingOrder.orderStatus) {
        setOrderStatus(existingOrder.orderStatus);
      }
      if (existingOrder.alterations && existingOrder.alterations.length > 0) {
        setAlterations(existingOrder.alterations.map(a => ({ ...a, wearer: wearerIdOf(a) })));
      }
      if (existingOrder.suits && existingOrder.suits.length > 0) {
        setSuits(existingOrder.suits.map(s => ({
          ...s,
          wearer: wearerIdOf(s),
          fabricimage: s.fabricImage?.url || s.fabricimage || 'null'
        })));
      }
    }
  }, [existingOrder, isEditMode]);

  const selectedCustomer = customers.find(c => c._id === customerId);

  // Who a suit can be for: the family of this customer, plus anyone already on the order being edited
  const wearers = useMemo(() => {
    if (!selectedCustomer) return [];
    const headId = familyHeadId(selectedCustomer);
    const family = customers.filter(c => c._id !== customerId && (c._id === headId || c.familyHead?._id === headId));
    const known = new Set([customerId, ...family.map(c => c._id)]);
    const others = [...(existingOrder?.suits || []), ...(existingOrder?.alterations || [])]
      .map(item => item.wearer)
      .filter(w => w?._id && !known.has(w._id) && known.add(w._id));
    return [...family, ...others];
  }, [customers, customerId, selectedCustomer, existingOrder]);
  const personOf = (wearerId) => wearers.find(w => w._id === wearerId) || selectedCustomer;

  // Adding a family member without leaving the form: name first, then sizes
  const [isAddingMember, setIsAddingMember] = useState(false);
  const [sizesFor, setSizesFor] = useState(null);
  
  // Helper to construct a default suit
  const createInitialSuit = (defaultService = null) => {
    const svc = defaultService || garmentServices[0] || { serviceName: 'Shalwar Qameez', price: 1500 };
    const baseRate = Number(svc.price) || 1500;
    return {
      serviceType: svc.serviceName || 'Shalwar Qameez',
      basePrice: baseRate,
      customizations: [],
      fabricDetails: '',
      volumeNo: '',
      staticTags: [],
      customDesign: '',
      price: baseRate,
      wearer: '',
      fabricimage: 'null'
    };
  };

  // Suits dynamic array
  const [suits, setSuits] = useState([
    { 
      serviceType: 'Shalwar Qameez', 
      basePrice: 1500, 
      customizations: [], 
      fabricDetails: '', 
      volumeNo: '', 
      staticTags: [], 
      customDesign: '', 
      price: 1500, 
      wearer: editOrderId ? '' : (searchParams.get('wearerId') || ''),
      fabricimage: 'null' 
    }
  ]);

  // Sync default service when pricingList loads
  useEffect(() => {
    if (garmentServices.length > 0 && suits.length === 1 && suits[0].basePrice === 1500 && !suits[0].fabricDetails && suits[0].customizations.length === 0) {
      const first = garmentServices[0];
      const rate = Number(first.price) || 1500;
      setSuits([
        {
          ...suits[0],
          serviceType: first.serviceName,
          basePrice: rate,
          price: rate
        }
      ]);
    }
  }, [garmentServices]);

  // Auto-apply customer preferences
  useEffect(() => {
    if (selectedCustomer && !isEditMode) {
      const { tags: prefTags, note: extraNote } = styleDefaults(personOf(suits[0]?.wearer));

      if (prefTags.length > 0 && suits.length === 1 && suits[0].staticTags.length === 0 && !suits[0].fabricDetails) {
        const first = garmentServices[0] || { serviceName: 'Shalwar Qameez', price: 1500 };
        const rate = Number(first.price) || 1500;
        setSuits([
          { 
            serviceType: first.serviceName,
            basePrice: rate,
            customizations: [],
            fabricDetails: '', 
            volumeNo: '', 
            staticTags: prefTags, 
            customDesign: extraNote, 
            price: rate, 
            wearer: suits[0].wearer, 
            fabricimage: 'null' 
          }
        ]);
      }
    }
  }, [customerId, selectedCustomer, garmentServices]);

  // --- CAMERA HANDLING ---
  const startCamera = async (index) => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { 
          facingMode: { ideal: 'environment' },
          width: { ideal: 1280 },
          height: { ideal: 720 }
        }
      });
      setCameraStream(stream);
      setCameraSuitIndex(index);
    } catch (err) {
      console.error("Camera access error:", err);
      toast.error("Camera permission denied or camera not found.");
    }
  };

  const stopCamera = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => track.stop());
      setCameraStream(null);
    }
    setCameraSuitIndex(null);
  };

  useEffect(() => {
    if (cameraStream && videoRef.current) {
      videoRef.current.srcObject = cameraStream;
    }
  }, [cameraStream]);

  useEffect(() => {
    return () => {
      if (cameraStream) {
        cameraStream.getTracks().forEach(track => track.stop());
      }
    };
  }, [cameraStream]);

  const capturePhoto = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth || 640;
    canvas.height = videoRef.current.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
    
    canvas.toBlob((blob) => {
      if (blob && cameraSuitIndex !== null) {
        const file = new File([blob], `fabric_photo_${Date.now()}.jpg`, { type: 'image/jpeg' });
        handleSuitChange(cameraSuitIndex, 'fabricimage', file);
        toast.success("Fabric photo captured successfully!");
      }
      stopCamera();
    }, 'image/jpeg', 0.85);
  };

  // Suit Category & Customization Handlers
  const handleGarmentCategoryChange = (suitIndex, serviceName) => {
    const matched = garmentServices.find(g => g.serviceName === serviceName);
    const baseRate = Number(matched?.price || 0);

    setSuits(prevSuits => {
      const updated = [...prevSuits];
      const currentSuit = updated[suitIndex];
      const customSum = (currentSuit.customizations || []).reduce((acc, c) => acc + (Number(c.price) || 0), 0);
      updated[suitIndex] = {
        ...currentSuit,
        serviceType: serviceName,
        basePrice: baseRate,
        price: baseRate + customSum
      };
      return updated;
    });
  };

  const handleToggleSuitCustomization = (suitIndex, customItem) => {
    setSuits(prevSuits => {
      const updated = [...prevSuits];
      const currentSuit = updated[suitIndex];
      const currentCustoms = currentSuit.customizations || [];
      
      const exists = currentCustoms.some(c => c.name === customItem.serviceName);
      let newCustoms;
      if (exists) {
        newCustoms = currentCustoms.filter(c => c.name !== customItem.serviceName);
      } else {
        newCustoms = [
          ...currentCustoms,
          {
            name: customItem.serviceName,
            urduName: customItem.serviceNameUrdu || '',
            price: Number(customItem.price) || 0
          }
        ];
      }
      
      const base = Number(currentSuit.basePrice) || 0;
      const customSum = newCustoms.reduce((acc, c) => acc + (Number(c.price) || 0), 0);
      
      updated[suitIndex] = {
        ...currentSuit,
        customizations: newCustoms,
        price: base + customSum
      };
      return updated;
    });
  };

  // Calculations
  const suitsTotal = useMemo(() => {
    return suits.reduce((total, suit) => total + (Number(suit.price) || 0), 0);
  }, [suits]);

  const altsTotal = useMemo(() => {
    return alterations.reduce((total, alt) => total + (Number(alt.price) || 0), 0);
  }, [alterations]);

  const rawSubtotal = useMemo(() => {
    return suitsTotal + altsTotal;
  }, [suitsTotal, altsTotal]);

  const discountAmount = useMemo(() => {
    const pct = Number(discountPercent);
    if (!pct || pct <= 0) return 0;
    return Math.round((rawSubtotal * pct) / 100);
  }, [rawSubtotal, discountPercent]);

  const discountedSubtotal = useMemo(() => {
    return Math.max(0, rawSubtotal - discountAmount);
  }, [rawSubtotal, discountAmount]);

  const totalAmount = useMemo(() => {
    return discountedSubtotal;
  }, [discountedSubtotal]);

  const balanceAmount = useMemo(() => {
    return totalAmount - (Number(advancePaid) || 0);
  }, [totalAmount, advancePaid]);

  // Suit handlers
  const handleAddSuit = () => {
    const defaultSvc = garmentServices[0];
    setSuits([...suits, createInitialSuit(defaultSvc)]);
  };

  const handleAddSuitCopy = (sourceIndex = suits.length - 1) => {
    const src = suits[sourceIndex] || suits[0];
    if (!src) {
      handleAddSuit();
      return;
    }
    const clonedSuit = {
      serviceType: src.serviceType,
      basePrice: src.basePrice,
      customizations: JSON.parse(JSON.stringify(src.customizations || [])),
      fabricDetails: '',
      volumeNo: '',
      staticTags: [...(src.staticTags || [])],
      customDesign: src.customDesign || '',
      price: src.price,
      wearer: src.wearer || '',
      fabricimage: 'null'
    };
    setSuits([...suits, clonedSuit]);
    toast.success(`Suit #${suits.length + 1} added with same specifications as Suit #${sourceIndex + 1}!`);
  };

  const handleCopySpecs = (targetIndex, sourceIndex) => {
    const src = suits[sourceIndex];
    if (!src) return;
    setSuits(prevSuits => {
      const updated = [...prevSuits];
      updated[targetIndex] = {
        ...updated[targetIndex],
        serviceType: src.serviceType,
        basePrice: src.basePrice,
        customizations: JSON.parse(JSON.stringify(src.customizations || [])),
        staticTags: [...(src.staticTags || [])],
        customDesign: src.customDesign || '',
        wearer: updated[targetIndex].wearer, // the person already chosen stays
        price: src.price
      };
      return updated;
    });
    toast.success(`Copied specifications from Suit #${sourceIndex + 1} to Suit #${targetIndex + 1}!`);
  };

  const handleRemoveSuit = (index) => {
    if (suits.length === 1 && alterations.length === 0) {
      toast.warning("Order requires at least one suit or alteration.");
      return;
    }
    const newSuits = suits.filter((_, i) => i !== index);
    setSuits(newSuits);
  };

  const handleAddAlteration = () => {
    setAlterations([...alterations, { description: '', price: '' }]);
  };

  const handleRemoveAlteration = (index) => {
    if (alterations.length === 1 && suits.length === 0) {
      toast.warning("Order requires at least one suit or alteration.");
      return;
    }
    const newAlterations = alterations.filter((_, i) => i !== index);
    setAlterations(newAlterations);
  };

  const handleAlterationChange = (index, field, value) => {
    const newAlterations = [...alterations];
    newAlterations[index][field] = value;
    setAlterations(newAlterations);
  };

  const handleSuitChange = (index, field, value) => {
    const newSuits = [...suits];
    newSuits[index][field] = value;
    setSuits(newSuits);
  };

  // Changing the person also brings that person's saved style, unless the style was edited by hand
  const handleWearerChange = (index, wearerId) => {
    const before = styleDefaults(personOf(suits[index].wearer));
    const after = styleDefaults(personOf(wearerId));
    setSuits(suits.map((s, i) => {
      if (i !== index) return s;
      const tags = s.staticTags || [];
      const tagsUntouched = tags.length === 0 || tags.join('|') === before.tags.join('|');
      const noteUntouched = !s.customDesign || s.customDesign === before.note;
      return {
        ...s,
        wearer: wearerId,
        staticTags: tagsUntouched ? [...after.tags] : tags,
        customDesign: noteUntouched ? after.note : s.customDesign
      };
    }));
  };

  const handleCustomerChange = (id) => {
    setCustomerId(id);
    // Another customer has another family
    setSuits(suits.map(s => ({ ...s, wearer: '' })));
    setAlterations(alterations.map(a => ({ ...a, wearer: '' })));
  };

  const toggleTag = (suitIndex, tag) => {
    const newSuits = [...suits];
    const currentTags = newSuits[suitIndex].staticTags || [];
    
    if (currentTags.includes(tag)) {
      newSuits[suitIndex].staticTags = currentTags.filter(t => t !== tag);
    } else {
      newSuits[suitIndex].staticTags = [...currentTags, tag];
    }
    setSuits(newSuits);
  };

  // Voice to text
  const startListening = (suitIndex) => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
      toast.error("Voice typing is not supported in this browser. Please use Chrome.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'ur-PK';
    recognition.interimResults = false;
    
    toast.info("Listening...");
    recognition.start();

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      const newSuits = [...suits];
      const existingText = newSuits[suitIndex].customDesign;
      newSuits[suitIndex].customDesign = existingText ? `${existingText} ${transcript}` : transcript;
      setSuits(newSuits);
      toast.success("Voice transcribed successfully.");
    };

    recognition.onerror = (event) => {
      console.error(event.error);
      toast.error("Speech recognition error. Please try again.");
    };
  };

  // Booking calendar: how much work this order is, and whether an edit asks for more work or an earlier date
  const suitUnits = unitsOf(suits, tailoringList);
  const savedDueDate = existingOrder?.deliveryDate ? new Date(existingOrder.deliveryDate).toISOString().slice(0, 10) : '';
  const needsRoom = !isEditMode || !existingOrder || !savedDueDate || deliveryDate < savedDueDate ||
    suitUnits > unitsOf(existingOrder.suits || [], tailoringList);

  // Submit Order
  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!customerId) return toast.error("Please select a customer.");
    if (!deliveryDate) return toast.error("Delivery date is required.");
    if (suits.length === 0 && alterations.length === 0) {
      return toast.error("At least one suit or alteration is required.");
    }
    if (totalAmount === 0 && rawSubtotal === 0) return toast.warning("Total amount cannot be zero.");

    const formData = new FormData();
    formData.append('customer', customerId);
    formData.append('subtotal', rawSubtotal);
    formData.append('discountPercent', Number(discountPercent) || 0);
    formData.append('discountAmount', discountAmount);
    formData.append('totalAmount', totalAmount);
    if (!isEditMode) {
      formData.append('advancePaid', Number(advancePaid) || 0);
      formData.append('paymentMethod', advancePaymentMethod || 'Cash');
      formData.append('idempotencyKey', newIdempotencyKey());
    }
    formData.append('balanceAmount', balanceAmount);
    formData.append('bookingDate', bookingDate);
    formData.append('deliveryDate', deliveryDate);

        const suitsData = suits.map(s => ({
      ...(s._id ? { _id: s._id } : {}),
      serviceType: s.serviceType || 'Shalwar Qameez',
      basePrice: Number(s.basePrice) || 0,
      customizations: s.customizations || [],
      fabricDetails: s.fabricDetails || `${s.serviceType || 'Suit'}`,
      volumeNo: s.volumeNo || 'Standard',
      staticTags: s.staticTags || [],
      customDesign: s.customDesign || '',
      price: Number(s.price) || 0,
      wearer: s.wearer ? s.wearer : customerId
    }));
    formData.append('suits', JSON.stringify(suitsData));

    const alterationsData = alterations.map(alt => ({
      ...(alt._id ? { _id: alt._id } : {}),
      description: alt.description,
      price: Number(alt.price) || 0,
      wearer: alt.wearer || customerId
    }));
    formData.append('alterations', JSON.stringify(alterationsData));

    formData.append('orderStatus', orderStatus);

    const fabricImageSuitIndexes = [];
    suits.forEach((suit, index) => {
      if (suit.fabricimage && suit.fabricimage !== 'null' && typeof suit.fabricimage === 'object') {
        formData.append('fabricImages', suit.fabricimage);
        fabricImageSuitIndexes.push(index); // which suit this photo belongs to
      }
    });
    formData.append('fabricImageSuitIndexes', JSON.stringify(fabricImageSuitIndexes));

    if (isEditMode) {
      updateOrder({ id: editOrderId, data: formData }, {
        onSuccess: (response) => {
          setSavedOrder(response.data || response || existingOrder); 
          window.scrollTo(0, 0);
        }
      });
    } else {
      createOrder(formData, {
        onSuccess: (response) => {
          setSavedOrder(response.data || response); 
          window.scrollTo(0, 0);
        }
      });
    }
  };

  // Success Screen
  if (savedOrder) {
    return (
      <OrderSuccessScreen
        savedOrder={savedOrder}
        isEditMode={isEditMode}
        editOrderId={editOrderId}
        isWorker={isWorker}
        navigate={navigate}
      />
    );
  }

  const handleBack = () => {
    if (isEditMode && editOrderId) {
      navigate(isWorker ? '/worker/dashboard?tab=delivery_counter' : `/admin/allorders?viewOrderId=${editOrderId}`);
    } else {
      goBack();
    }
  };

  // An empty form must not be edited before the saved order fills it
  if (isEditMode && loadingExistingOrder) return <Preloader size="page" label="Loading Order Details..." />;

  return (
    <div className="bg-gray-50 min-h-[85vh] p-2 sm:p-4 md:p-6">
      <div className="max-w-5xl mx-auto space-y-4 sm:space-y-5">
        
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div className="flex items-center gap-3">
            <button 
              onClick={handleBack} 
              type="button"
              className="p-2 bg-white hover:bg-gray-100 border border-gray-200 rounded text-gray-700 hover:text-black transition shadow-xs cursor-pointer"
              title="Back"
            >
              <FiArrowLeft className="text-base" />
            </button>
            <div>
              <h2 className="text-lg sm:text-2xl font-black text-gray-900 tracking-tight flex items-center gap-2">
                <span className="w-2 h-4 sm:h-5 bg-gold rounded inline-block"></span>
                {isEditMode 
                  ? `Edit Order #BT-${existingOrder?.orderNumber || ''}` 
                  : (isWorker ? 'Karigar Order Booking' : 'Create New Order')}
              </h2>
              <p className="text-[11px] sm:text-xs text-gray-500 mt-0.5 font-medium">
                {isEditMode
                  ? 'Update garment styling, fabric notes, measurements, and order status.'
                  : (isWorker ? `Booking on behalf of: ${user?.name || 'Worker'}` : 'Configure garments, customizations, and billing details in section order.')}
              </p>
            </div>
          </div>
          <div className="flex items-center shrink-0 whitespace-nowrap gap-1.5 sm:gap-2 text-xs font-bold text-gray-700 bg-white px-2.5 sm:px-3 py-1.5 rounded border border-gray-200 shadow-sm self-start sm:self-auto">
            <span>Garment Items:</span>
            <span className="bg-[#0F172A] text-gold px-2 py-0.5 rounded font-black">
              {suits.length} {suits.length === 1 ? 'Suit' : 'Suits'}
            </span>
          </div>
        </div>

        <SectionNav sections={FORM_SECTIONS} className="sticky top-0 z-20 shadow-sm" />

        <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
          {/* SECTION 1: CUSTOMER INFORMATION */}
          <div id="order-customer">
          <OrderCustomerSection
            customers={customers}
            loadingCustomers={loadingCustomers}
            customerId={customerId}
            setCustomerId={handleCustomerChange}
            isEditMode={isEditMode}
            selectedCustomer={selectedCustomer}
          />
          </div>

          {/* SECTION 2: GARMENTS & CUSTOMIZATIONS */}
          <div id="order-garments">
          <OrderGarmentsSection
            suits={suits}
            alterations={alterations}
            garmentServices={garmentServices}
            customizationList={customizationList}
            selectedCustomer={selectedCustomer}
            wearers={wearers}
            handleWearerChange={handleWearerChange}
            onAddMember={selectedCustomer && !selectedCustomer.familyHead ? () => setIsAddingMember(true) : null}
            commonTags={COMMON_TAGS}
            handleCopySpecs={handleCopySpecs}
            handleRemoveSuit={handleRemoveSuit}
            handleGarmentCategoryChange={handleGarmentCategoryChange}
            handleToggleSuitCustomization={handleToggleSuitCustomization}
            handleSuitChange={handleSuitChange}
            toggleTag={toggleTag}
            startCamera={startCamera}
            startListening={startListening}
            handleAddSuit={handleAddSuit}
            handleAddSuitCopy={handleAddSuitCopy}
            handleAddAlteration={handleAddAlteration}
            handleRemoveAlteration={handleRemoveAlteration}
            handleAlterationChange={handleAlterationChange}
          />
          </div>

          {/* SECTION 3: ORDER SUMMARY & BILL BREAKDOWN */}
          <div id="order-summary">
          <OrderSummaryTable
            suits={suits}
            alterations={alterations}
            wearerName={(id) => personOf(id)?.name}
            rawSubtotal={rawSubtotal}
          />
          </div>

          {/* SECTION 4: DELIVERY & PAYMENT SETTLEMENT */}
          <div id="order-payment">
          <OrderPaymentSection
            bookingDate={bookingDate}
            setBookingDate={setBookingDate}
            deliveryDate={deliveryDate}
            setDeliveryDate={setDeliveryDate}
            suitUnits={suitUnits}
            needsRoom={needsRoom}
            isWorker={isWorker}
            discountLocked={isEditMode && existingOrder ? isPartlyDelivered(existingOrder) : false}
            discountPercent={discountPercent}
            setDiscountPercent={setDiscountPercent}
            discountAmount={discountAmount}
            rawSubtotal={rawSubtotal}
            totalAmount={totalAmount}
            advancePaid={advancePaid}
            setAdvancePaid={setAdvancePaid}
            advancePaymentMethod={advancePaymentMethod}
            setAdvancePaymentMethod={setAdvancePaymentMethod}
            isEditMode={isEditMode}
            editOrderId={editOrderId}
            existingOrder={existingOrder}
            orderStatus={orderStatus}
            setOrderStatus={setOrderStatus}
            isPending={isPending}
          />
          </div>
        </form>

        {isAddingMember && selectedCustomer && (
          <FamilyMemberFormModal
            head={selectedCustomer}
            closeModal={() => setIsAddingMember(false)}
            onAdded={(member) => {
              setIsAddingMember(false);
              setSizesFor(member);
            }}
          />
        )}
        {sizesFor && (
          <CustomerMeasurementFormModal customer={sizesFor} config={{ mode: 'new' }} closeModal={() => setSizesFor(null)} />
        )}

        {/* Live Camera Modal */}
        <OrderCameraModal
          cameraStream={cameraStream}
          cameraSuitIndex={cameraSuitIndex}
          videoRef={videoRef}
          stopCamera={stopCamera}
          capturePhoto={capturePhoto}
        />

      </div>
    </div>
  );
};

export default CreateOrder;

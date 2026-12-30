// Family group: a member keeps only name and sizes; contact, orders and khata belong to the head.
export const isFamilyMember = (customer) => Boolean(customer?.familyHead);

export const familyHeadId = (customer) => customer?.familyHead?._id || customer?.familyHead || customer?._id;

export const familyCode = (customer) => (customer?.familyNumber ? `F-${customer.familyNumber}` : '');

// Own number / address if there is one, otherwise the head's
export const contactOf = (customer) => {
  const head = customer?.familyHead || {};
  return {
    phone: customer?.phone || head.phone,
    whatsapp: customer?.whatsapp || (customer?.phone ? '' : head.whatsapp),
    address: customer?.address || head.address,
    city: customer?.city || head.city
  };
};

// Orders are booked on the head; a member is only preselected as the wearer
export const newOrderPath = (customer) =>
  `/admin/orders/create?customerId=${familyHeadId(customer)}${isFamilyMember(customer) ? `&wearerId=${customer._id}` : ''}`;

// Names of the family members this order is made for, when that is not the customer: "Bilal, Hamza"
export const otherWearerNames = (order) => {
  const names = [...(order.suits || []), ...(order.alterations || [])]
    .filter((item) => item.wearer?.name && item.wearer._id !== order.customer?._id)
    .map((item) => item.wearer.name);
  return [...new Set(names)].join(', ');
};

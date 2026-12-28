import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import API from '../api/axios';

export const useGetFamily = (customerId) =>
  useQuery({
    queryKey: ['family', customerId],
    queryFn: async () => (await API.get(`/customer/${customerId}/family`)).data,
    enabled: Boolean(customerId)
  });

const useFamilyAction = (path, successMessage) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ customerId, data }) => (await API.post(`/customer/${customerId}/family/${path}`, data)).data,
    onSuccess: () => {
      toast.success(successMessage);
      ['family', 'customers', 'customerProfile', 'customerLedger', 'customer-dues', 'orders', 'order']
        .forEach((key) => queryClient.invalidateQueries({ queryKey: [key] }));
    },
    onError: (error) => toast.error(error.response?.data?.message || 'Could not update the family.')
  });
};

export const useAddFamilyMember = () => useFamilyAction('members', 'Family member added!');
export const useLinkFamilyMember = () => useFamilyAction('link', 'Customer added to the family!');
export const useMakeIndependent = () => useFamilyAction('independent', 'This person is now an independent customer.');
export const useChangeFamilyHead = () => useFamilyAction('change-head', 'Family head changed!');

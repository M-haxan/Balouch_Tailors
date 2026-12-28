import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import API from '../api/axios';

// Always asked fresh from the server: any order, suit or setting can change the answer
const useCapacityQuery = (path, params, enabled = true) =>
  useQuery({
    queryKey: ['capacity', path, params],
    queryFn: async () => (await API.get(`/capacity/${path}`, { params })).data,
    enabled,
    staleTime: 0,
    refetchOnMount: 'always',
    placeholderData: path === 'calendar' ? keepPreviousData : undefined
  });

export const useCapacitySettings = () => useCapacityQuery('settings');
export const useCapacityCalendar = (from, to) => useCapacityQuery('calendar', { from, to });
export const useCapacityDay = (date) => useCapacityQuery('day', { date }, Boolean(date));
export const useCapacityCheck = ({ date, units, excludeOrderId }) =>
  useCapacityQuery('check', { date, units, excludeOrderId }, Boolean(date));

export const useSaveCapacitySettings = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data) => (await API.put('/capacity/settings', data)).data,
    onSuccess: () => {
      toast.success('Capacity saved. The booking calendar is updated.');
      queryClient.invalidateQueries({ queryKey: ['capacity'] });
    },
    onError: (error) => toast.error(error.response?.data?.message || 'Could not save the capacity.')
  });
};

// Load these lists again after a save. A name covers every query whose key starts with it,
// and [name, id] only the one of that id.
export const refresh = (queryClient, ...names) => {
  names.forEach((name) => queryClient.invalidateQueries({ queryKey: [name].flat() }));
};

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, type InsertInteraction } from "@shared/routes";

export function useInteractions() {
  return useQuery({
    queryKey: [api.interactions.list.path],
    queryFn: async () => {
      const res = await fetch(api.interactions.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch interactions");
      return api.interactions.list.responses[200].parse(await res.json());
    },
  });
}

export function useCreateInteraction() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertInteraction) => {
      const validated = api.interactions.create.input.parse(data);
      const res = await fetch(api.interactions.create.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create interaction");
      return api.interactions.create.responses[201].parse(await res.json());
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.interactions.list.path] }),
  });
}

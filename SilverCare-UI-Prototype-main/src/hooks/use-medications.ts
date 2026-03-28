import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

export interface Medication {
  id: string;
  name: string;
  dosage: string;
  frequency: string;
  time_of_day: string;
  notes: string;
  is_active: boolean;
  created_at: string;
}

export interface MedicationLog {
  id: string;
  medication_id: string;
  log_date: string;
  status: "upcoming" | "taken" | "skipped";
  taken_at: string | null;
}

export const useMedications = () => {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["medications", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("medications")
        .select("*")
        .eq("is_active", true)
        .order("time_of_day", { ascending: true });
      if (error) throw error;
      return data as Medication[];
    },
    enabled: !!user,
  });
};

export const useTodayLogs = () => {
  const { user } = useAuth();
  const today = new Date().toISOString().split("T")[0];
  return useQuery({
    queryKey: ["medication_logs", user?.id, today],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("medication_logs")
        .select("*")
        .eq("log_date", today);
      if (error) throw error;
      return data as MedicationLog[];
    },
    enabled: !!user,
  });
};

export const useAddMedication = () => {
  const qc = useQueryClient();
  const { user } = useAuth();
  return useMutation({
    mutationFn: async (med: { name: string; dosage: string; frequency: string; time_of_day: string; notes: string }) => {
      const { error } = await supabase.from("medications").insert({ ...med, user_id: user!.id });
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["medications"] }); toast.success("Medication added"); },
    onError: (e) => toast.error(e.message),
  });
};

export const useUpdateMedication = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Medication> & { id: string }) => {
      const { error } = await supabase.from("medications").update(updates).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["medications"] }); toast.success("Medication updated"); },
    onError: (e) => toast.error(e.message),
  });
};

export const useDeleteMedication = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("medications").update({ is_active: false }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["medications"] }); toast.success("Medication removed"); },
    onError: (e) => toast.error(e.message),
  });
};

export const useLogMedication = () => {
  const qc = useQueryClient();
  const { user } = useAuth();
  return useMutation({
    mutationFn: async ({ medication_id, status }: { medication_id: string; status: "taken" | "skipped" | "upcoming" }) => {
      const today = new Date().toISOString().split("T")[0];
      const { data: existing } = await supabase
        .from("medication_logs")
        .select("id, status")
        .eq("medication_id", medication_id)
        .eq("log_date", today)
        .maybeSingle();

      if (existing) {
        const newStatus = existing.status === status ? "upcoming" : status;
        const { error } = await supabase.from("medication_logs").update({
          status: newStatus,
          taken_at: newStatus === "taken" ? new Date().toISOString() : null,
        }).eq("id", existing.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("medication_logs").insert({
          medication_id,
          user_id: user!.id,
          log_date: today,
          status,
          taken_at: status === "taken" ? new Date().toISOString() : null,
        });
        if (error) throw error;
      }
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["medication_logs"] }),
    onError: (e) => toast.error(e.message),
  });
};

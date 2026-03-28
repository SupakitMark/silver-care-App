import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

export interface Task {
  id: string;
  title: string;
  assignee_id: string | null;
  due_date: string | null;
  is_completed: boolean;
  completed_at: string | null;
  notes: string;
  created_at: string;
}

export interface FamilyMember {
  id: string;
  name: string;
  relationship: string;
}

export const useFamilyMembers = () => {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["family_members", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase.from("family_members").select("*").order("name");
      if (error) throw error;
      return data as FamilyMember[];
    },
    enabled: !!user,
  });
};

export const useAddFamilyMember = () => {
  const qc = useQueryClient();
  const { user } = useAuth();
  return useMutation({
    mutationFn: async (member: { name: string; relationship: string }) => {
      const { error } = await supabase.from("family_members").insert({ ...member, user_id: user!.id });
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["family_members"] }); toast.success("Family member added"); },
    onError: (e) => toast.error(e.message),
  });
};

export const useTasks = () => {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["tasks", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("tasks")
        .select("*, family_members(name)")
        .order("is_completed", { ascending: true })
        .order("due_date", { ascending: true });
      if (error) throw error;
      return data as (Task & { family_members: { name: string } | null })[];
    },
    enabled: !!user,
  });
};

export const useAddTask = () => {
  const qc = useQueryClient();
  const { user } = useAuth();
  return useMutation({
    mutationFn: async (task: { title: string; assignee_id: string | null; due_date: string | null; notes: string }) => {
      const { error } = await supabase.from("tasks").insert({ ...task, user_id: user!.id });
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["tasks"] }); toast.success("Task added"); },
    onError: (e) => toast.error(e.message),
  });
};

export const useToggleTask = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, is_completed }: { id: string; is_completed: boolean }) => {
      const { error } = await supabase.from("tasks").update({
        is_completed,
        completed_at: is_completed ? new Date().toISOString() : null,
      }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["tasks"] }),
    onError: (e) => toast.error(e.message),
  });
};

export const useDeleteTask = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("tasks").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["tasks"] }); toast.success("Task deleted"); },
    onError: (e) => toast.error(e.message),
  });
};

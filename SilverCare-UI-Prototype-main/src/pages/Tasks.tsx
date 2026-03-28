import { motion } from "framer-motion";
import { useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Plus, Trash2, Loader2, UserPlus, ClipboardList } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useTasks, useAddTask, useToggleTask, useDeleteTask, useFamilyMembers, useAddFamilyMember } from "@/hooks/use-tasks";

const Tasks = () => {
  const { data: tasks, isLoading } = useTasks();
  const { data: familyMembers } = useFamilyMembers();
  const addTask = useAddTask();
  const toggleTask = useToggleTask();
  const deleteTask = useDeleteTask();
  const addMember = useAddFamilyMember();

  const [open, setOpen] = useState(false);
  const [memberOpen, setMemberOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [assigneeId, setAssigneeId] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [memberName, setMemberName] = useState("");
  const [memberRelation, setMemberRelation] = useState("");

  const handleAddTask = async () => {
    if (!title.trim()) return;
    await addTask.mutateAsync({
      title: title.trim(),
      assignee_id: assigneeId || null,
      due_date: dueDate || null,
      notes: "",
    });
    setTitle(""); setAssigneeId(""); setDueDate(""); setOpen(false);
  };

  const handleAddMember = async () => {
    if (!memberName.trim()) return;
    await addMember.mutateAsync({ name: memberName.trim(), relationship: memberRelation });
    setMemberName(""); setMemberRelation(""); setMemberOpen(false);
  };

  const pendingTasks = tasks?.filter((t) => !t.is_completed) ?? [];
  const completedTasks = tasks?.filter((t) => t.is_completed) ?? [];

  return (
    <div className="px-5 pt-6">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-extrabold text-foreground">Tasks</h1>
          <div className="flex gap-2">
            <Dialog open={memberOpen} onOpenChange={setMemberOpen}>
              <DialogTrigger asChild>
                <button className="w-9 h-9 rounded-full bg-secondary flex items-center justify-center">
                  <UserPlus size={16} className="text-secondary-foreground" />
                </button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>Add Family Member</DialogTitle></DialogHeader>
                <div className="space-y-4 pt-2">
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground mb-1 block">Name *</label>
                    <Input placeholder="e.g. John" value={memberName} onChange={(e) => setMemberName(e.target.value)} className="h-12 rounded-xl bg-card" />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground mb-1 block">Relationship</label>
                    <Input placeholder="e.g. Son, Daughter" value={memberRelation} onChange={(e) => setMemberRelation(e.target.value)} className="h-12 rounded-xl bg-card" />
                  </div>
                  <Button onClick={handleAddMember} className="w-full h-12 rounded-xl font-bold" disabled={addMember.isPending}>
                    {addMember.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : "Add Member"}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <button className="w-9 h-9 rounded-full bg-primary flex items-center justify-center">
                  <Plus size={18} className="text-primary-foreground" />
                </button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>Add New Task</DialogTitle></DialogHeader>
                <div className="space-y-4 pt-2">
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground mb-1 block">Task *</label>
                    <Input placeholder="Task name" value={title} onChange={(e) => setTitle(e.target.value)} className="h-12 rounded-xl bg-card" />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground mb-1 block">Assign to</label>
                    <Select value={assigneeId} onValueChange={setAssigneeId}>
                      <SelectTrigger className="h-12 rounded-xl bg-card">
                        <SelectValue placeholder="Select member" />
                      </SelectTrigger>
                      <SelectContent>
                        {familyMembers?.map((m) => (
                          <SelectItem key={m.id} value={m.id}>{m.name}{m.relationship && ` (${m.relationship})`}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground mb-1 block">Due Date</label>
                    <Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="h-12 rounded-xl bg-card" />
                  </div>
                  <Button onClick={handleAddTask} className="w-full h-12 rounded-xl font-bold" disabled={addTask.isPending}>
                    {addTask.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : "Add Task"}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-3">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-16 rounded-xl" />)}</div>
        ) : tasks && tasks.length > 0 ? (
          <>
            {pendingTasks.length > 0 && (
              <div className="space-y-3 mb-6">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Pending ({pendingTasks.length})</p>
                {pendingTasks.map((task) => (
                  <div key={task.id} className="flex items-center gap-3 p-4 bg-card rounded-xl border border-border">
                    <Checkbox
                      checked={false}
                      onCheckedChange={() => toggleTask.mutate({ id: task.id, is_completed: true })}
                      className="data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-card-foreground truncate">{task.title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {task.family_members?.name && `Assigned to: ${task.family_members.name}`}
                        {task.due_date && ` · Due: ${task.due_date}`}
                      </p>
                    </div>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <button className="w-8 h-8 rounded-full flex items-center justify-center text-muted-foreground hover:text-destructive shrink-0">
                          <Trash2 size={14} />
                        </button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete task?</AlertDialogTitle>
                          <AlertDialogDescription>This will permanently delete this task.</AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction onClick={() => deleteTask.mutate(task.id)} className="bg-destructive text-destructive-foreground">Delete</AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                ))}
              </div>
            )}

            {completedTasks.length > 0 && (
              <div className="space-y-3">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Completed ({completedTasks.length})</p>
                {completedTasks.map((task) => (
                  <div key={task.id} className="flex items-center gap-3 p-4 bg-card rounded-xl border border-border opacity-60">
                    <Checkbox
                      checked={true}
                      onCheckedChange={() => toggleTask.mutate({ id: task.id, is_completed: false })}
                      className="data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-muted-foreground line-through truncate">{task.title}</p>
                    </div>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <button className="w-8 h-8 rounded-full flex items-center justify-center text-muted-foreground hover:text-destructive shrink-0">
                          <Trash2 size={14} />
                        </button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete task?</AlertDialogTitle>
                          <AlertDialogDescription>This will permanently delete this task.</AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction onClick={() => deleteTask.mutate(task.id)} className="bg-destructive text-destructive-foreground">Delete</AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                ))}
              </div>
            )}
          </>
        ) : (
          <div className="flex flex-col items-center justify-center py-16">
            <div className="w-16 h-16 rounded-full bg-accent flex items-center justify-center mb-4">
              <ClipboardList size={28} className="text-accent-foreground" />
            </div>
            <p className="text-base font-semibold text-foreground mb-1">No tasks yet</p>
            <p className="text-sm text-muted-foreground mb-4">Add family members first, then create tasks</p>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default Tasks;

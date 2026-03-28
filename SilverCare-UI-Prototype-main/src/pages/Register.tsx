import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Heart, Loader2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

const Register = () => {
  const navigate = useNavigate();
  const { signUp } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password || !confirmPassword) { toast.error("Please fill in all fields"); return; }
    if (password !== confirmPassword) { toast.error("Passwords don't match"); return; }
    if (password.length < 6) { toast.error("Password must be at least 6 characters"); return; }

    setLoading(true);
    const { error } = await signUp(email, password, name);
    setLoading(false);
    if (error) {
      toast.error(error);
    } else {
      toast.success("Account created! Please check your email to verify your account.");
      navigate("/");
    }
  };

  return (
    <div className="max-w-md mx-auto min-h-screen flex flex-col items-center justify-center px-8 bg-background">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full"
      >
        <div className="flex items-center justify-center gap-2 mb-2">
          <div className="w-12 h-12 rounded-2xl bg-primary flex items-center justify-center shadow-lg">
            <Heart size={24} className="text-primary-foreground" />
          </div>
        </div>
        <h1 className="text-2xl font-extrabold text-center text-foreground mb-1">
          SilverCare
        </h1>
        <p className="text-center text-muted-foreground text-sm mb-8">
          Create Account
        </p>

        <form onSubmit={handleRegister} className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-muted-foreground mb-1 block">Full Name</label>
            <Input type="text" placeholder="John Doe" value={name} onChange={(e) => setName(e.target.value)} className="h-12 rounded-xl bg-card" required />
          </div>
          <div>
            <label className="text-xs font-semibold text-muted-foreground mb-1 block">Email</label>
            <Input type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} className="h-12 rounded-xl bg-card" required />
          </div>
          <div>
            <label className="text-xs font-semibold text-muted-foreground mb-1 block">Password</label>
            <Input type="password" placeholder="Min. 6 characters" value={password} onChange={(e) => setPassword(e.target.value)} className="h-12 rounded-xl bg-card" required />
          </div>
          <div>
            <label className="text-xs font-semibold text-muted-foreground mb-1 block">Confirm Password</label>
            <Input type="password" placeholder="••••••••" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="h-12 rounded-xl bg-card" required />
          </div>
          <Button type="submit" className="w-full h-12 rounded-xl font-bold text-base" disabled={loading}>
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Sign up"}
          </Button>
        </form>

        <p className="text-center text-sm text-muted-foreground mt-6">
          Already have an account?{" "}
          <button onClick={() => navigate("/")} className="text-primary font-semibold">Log in</button>
        </p>
      </motion.div>
    </div>
  );
};

export default Register;

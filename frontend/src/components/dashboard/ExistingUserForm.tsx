import { useState, type FormEvent } from "react";
import { Sparkles, UserRound } from "lucide-react";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { TopNControl } from "@/components/dashboard/TopNControl";

interface ExistingUserFormProps {
  onSubmit: (userId: string, topN: number) => void;
  isLoading: boolean;
}

export function ExistingUserForm({ onSubmit, isLoading }: ExistingUserFormProps) {
  const [userId, setUserId] = useState("");
  const [topN, setTopN] = useState(10);
  const [touched, setTouched] = useState(false);

  const isValid = userId.trim().length > 0;

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setTouched(true);
    if (!isValid) return;
    onSubmit(userId.trim(), topN);
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <Input
        label="User ID"
        value={userId}
        onChange={(e) => setUserId(e.target.value)}
        placeholder="e.g. user-4471"
        iconLeft={<UserRound className="size-4" />}
        hint={touched && !isValid ? undefined : "Any existing user ID from the catalog's rating history."}
        className={touched && !isValid ? "border-danger/60 focus:ring-danger/20" : undefined}
      />
      {touched && !isValid && <p className="-mt-4 text-xs text-danger">Enter a user ID to continue.</p>}

      <TopNControl value={topN} onChange={setTopN} />

      <Button
        type="submit"
        size="lg"
        isLoading={isLoading}
        iconLeft={!isLoading ? <Sparkles className="size-4" /> : undefined}
      >
        Generate AI Recommendations
      </Button>
    </form>
  );
}

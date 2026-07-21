"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { setUserRole } from "@/app/(admin)/actions";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { ChevronDown } from "lucide-react";

type UserRoleSelectProps = {
  userId: string;
  role: "USER" | "ADMIN";
  disabled?: boolean;
};

export function UserRoleSelect({
  userId,
  role,
  disabled,
}: UserRoleSelectProps) {
  const [pending, startTransition] = useTransition();

  function updateRole(nextRole: "USER" | "ADMIN") {
    if (nextRole === role) return;

    startTransition(async () => {
      const result = await setUserRole({ userId, role: nextRole });
      if (result?.error) {
        toast.error(result.error);
        return;
      }
      toast.success(`Role updated to ${nextRole}`);
    });
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          disabled={disabled || pending}
          className="h-8 gap-1"
        >
          {role}
          <ChevronDown className="h-3.5 w-3.5 opacity-60" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => updateRole("USER")}>
          USER
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => updateRole("ADMIN")}>
          ADMIN
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

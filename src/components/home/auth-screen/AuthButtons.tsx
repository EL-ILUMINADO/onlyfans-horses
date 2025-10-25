"use client";
import { Button } from "@/components/ui/button";
import {
  RegisterLink,
  LoginLink,
} from "@kinde-oss/kinde-auth-nextjs/components";
import { useState } from "react";

export const AuthButtons = () => {
  const [loading, setLoading] = useState(false);

  return (
    <div className="flex gap-3 md:flex-row flex-col">
      <RegisterLink className="flex-1" onClick={() => setLoading(true)}>
        <Button
          className="w-full select-none"
          variant="outline"
          disabled={loading}
        >
          Sign Up
        </Button>
      </RegisterLink>
      <LoginLink className="flex-1" onClick={() => setLoading(true)}>
        <Button className="w-full select-none" disabled={loading}>
          Log In
        </Button>
      </LoginLink>
    </div>
  );
};

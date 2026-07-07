"use client";

import { useEffect } from "react";
import { useUser } from "@clerk/nextjs";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";

export function AuthProvisioner() {
  const { isSignedIn, isLoaded } = useUser();
  const upsertMe = useMutation(api.users.upsertMe);

  useEffect(() => {
    if (!isLoaded || !isSignedIn) {
      return;
    }

    void upsertMe();
  }, [isLoaded, isSignedIn, upsertMe]);

  return null;
}

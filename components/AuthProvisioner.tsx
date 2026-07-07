"use client";

import { useEffect } from "react";
import { useUser } from "@clerk/nextjs";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";

export function AuthProvisioner() {
  const { isSignedIn, isLoaded } = useUser();
  const upsertMe = useMutation(api.users.upsertMe);
  const ensureDefaultOrg = useMutation(api.organizations.ensureDefaultOrg);

  useEffect(() => {
    if (!isLoaded || !isSignedIn) {
      return;
    }

    void upsertMe({}).then(() => ensureDefaultOrg({}));
  }, [ensureDefaultOrg, isLoaded, isSignedIn, upsertMe]);

  return null;
}

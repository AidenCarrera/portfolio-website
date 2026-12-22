"use client";

import Link from "next/link";
import StatusPage from "@/components/common/StatusPage";
import { BUTTON_PRIMARY, BUTTON_SECONDARY } from "@/lib/styles";

export default function ErrorPage({ retry }: { retry: () => void }) {
  return (
    <StatusPage
      title="Something went wrong"
      message="This page hit an unexpected problem. Trying again may fix it."
    >
      <button type="button" onClick={() => retry()} className={BUTTON_PRIMARY}>
        Try Again
      </button>
      <Link href="/" className={BUTTON_SECONDARY}>
        Return Home
      </Link>
    </StatusPage>
  );
}

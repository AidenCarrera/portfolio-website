import Link from "next/link";
import HoverArrow from "@/components/common/HoverArrow";
import StatusPage from "@/components/common/StatusPage";
import { BUTTON_PRIMARY, BUTTON_SECONDARY } from "@/lib/styles";

export default function NotFound() {
  return (
    <StatusPage
      title={
        <>
          <span className="text-brand">404</span> Page not found
        </>
      }
      message="The page you're looking for may have moved or no longer exists."
    >
      <Link href="/" className={BUTTON_PRIMARY}>
        Return Home
      </Link>
      <Link href="/projects" className={BUTTON_SECONDARY}>
        View Projects
        <HoverArrow direction="forward" size={17} />
      </Link>
    </StatusPage>
  );
}

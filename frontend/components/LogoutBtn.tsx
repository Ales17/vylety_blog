"use client";
import { useRouter } from "next/navigation";
import Button from "./Button";
export default function LogoutBtn() {
  const router = useRouter();

  return (
    <>
      <Button
        onClick={async () => {
          await fetch("/api/logout", { method: "POST" });
          router.push("/login");
        }}
        label={"Odhlásit se"}
      />
    </>
  );
}

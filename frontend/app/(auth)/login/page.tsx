"use client";

import { useState, useEffect, FormEvent } from "react";
import { useRouter } from "next/navigation";
import Input from "@/components/Input";
import Button from "@/components/Button";
import { z } from "zod";
import MessageBox from "@/components/MessageBox";

const loginSchema = z.object({
  email: z.email(),
  password: z.string().min(6, "Heslo musí mít alespoň 6 znaků."),
});

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [isLoading, setIsLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  const [msg, setMsg] = useState("");
  const [isMessageVisible, setIsMessageVisible] = useState(false);

  const router = useRouter();

  useEffect(() => {
    if (cooldown > 0) {
      const timer = setTimeout(() => setCooldown(cooldown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [cooldown]);

  const resetMessageBox = () => {
    setMsg("");
    setIsMessageVisible(false);
  };

  const activateMessage = (text: string) => {
    setMsg(text);
    setIsMessageVisible(true);
  };

  const handleLoginBtn = async (e: FormEvent) => {
    e.preventDefault();

    if (cooldown > 0) return;

    setIsLoading(true);
    resetMessageBox();

    const result = loginSchema.safeParse({ email: email, password: password });

    if (result.success === false) {
      setIsLoading(false);
      const errorMsg =
        result.error.issues[0]?.message === "Invalid email"
          ? "Chybný formát e-mailu."
          : result.error.issues[0]?.message || "Vyplňte správně všechna pole.";

      activateMessage(errorMsg);
      return;
    }

    try {
      const response = await fetch("/api/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email,
          password: password,
        }),
      });

      if (!response.ok) {
        throw new Error("Authentication failed");
      }

      activateMessage("Přihlášení úspěšné. Přesměrovávám...");
      setCooldown(2);

      router.refresh();
      router.push("/");
    } catch (err) {
      activateMessage("Nesprávný e-mail nebo heslo.");
      setCooldown(5);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white flex flex-col w-full">
      <h1 className="mb-2 text-center">Přihlášení</h1>

      {isMessageVisible && (
        <MessageBox text={msg} closeFun={() => resetMessageBox()} />
      )}

      <div className="mb-2">
        <label htmlFor="email">E-mail</label>
      </div>
      <div className="mb-4">
        <Input
          type="email"
          onChange={(e: any) => setEmail(e?.target?.value ?? e)}
          placeholder="jan@novak.cz"
          id="email"
          name="email"
          disabled={isLoading}
        />
      </div>

      <div className="mb-2">
        <label htmlFor="password">Heslo</label>
      </div>
      <div className="mb-6">
        <Input
          type="password"
          onChange={(e: any) => setPassword(e?.target?.value ?? e)}
          placeholder="••••••••"
          id="password"
          name="password"
          disabled={isLoading}
        />
      </div>

      <div>
        <Button
          label={isLoading ? "Načítání..." : "Přihlásit se"}
          onClick={handleLoginBtn}
          disabled={isLoading || cooldown > 0}
        />
      </div>

      <div className="mt-4 ">
        <Button
          label="Zapomenuté heslo?"
          onClick={() => router.push("/forgot-password")}
        />
      </div>
    </div>
  );
}
